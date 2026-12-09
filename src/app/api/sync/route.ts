import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  createServiceSupabaseClient,
  getAuthenticatedAdmin,
  timingSafeCompare,
} from "../../../lib/supabase/server";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
};

function extractBearerToken(request: Request, bodySecret?: string): string | null {
  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return typeof bodySecret === "string" && bodySecret.trim().length > 0
    ? bodySecret.trim()
    : null;
}

async function authorizeSyncRequest(request: Request, bodySecret?: string): Promise<boolean> {
  // 1. Machine-to-machine secret (fail closed if SYNC_API_KEY env var is unset)
  const expectedSecret = process.env.SYNC_API_KEY;
  const providedSecret = extractBearerToken(request, bodySecret);
  if (expectedSecret && providedSecret && timingSafeCompare(providedSecret, expectedSecret)) {
    return true;
  }

  // 2. Authenticated Admin Supabase session (for /dashboard UI)
  const admin = await getAuthenticatedAdmin();
  return Boolean(admin);
}

export async function GET(request: Request) {
  const authorized = await authorizeSyncRequest(request);
  if (!authorized) {
    return NextResponse.json(
      { error: "Unauthorized: Admin session or valid SYNC_API_KEY required." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const { searchParams } = new URL(request.url);
  const isFull = searchParams.get("full") === "true";

  const supabase = createServiceSupabaseClient() ?? (await createServerSupabaseClient());
  if (!supabase) {
    return NextResponse.json(
      {
        status: "unconfigured",
        error: "Supabase environment variables are not configured on the server.",
        stats: { total_inquiries: 0, total_inventory: 0, total_matches: 0, total_owners: 0 },
        inventory: [],
        inquiries: [],
        matches: [],
        owner_listings: [],
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const { data, error } = await supabase
      .from("portal_state")
      .select("data, updated_at")
      .eq("id", "latest")
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: "Failed to query portal_state from Supabase." },
        { status: 502, headers: NO_STORE_HEADERS }
      );
    }

    const live = (data?.data as Record<string, unknown> | null) ?? {
      updated_at: null,
      stats: { total_inquiries: 0, total_inventory: 0, total_matches: 0, total_owners: 0 },
      inventory: [],
      inquiries: [],
      matches: [],
      owner_listings: [],
    };

    if (isFull) {
      return NextResponse.json(live, { headers: NO_STORE_HEADERS });
    }

    return NextResponse.json(
      {
        status: "online",
        source: "supabase_live",
        updated_at: live.updated_at || data?.updated_at || null,
        stats: live.stats,
        message: "NextProp4U Agent CRM Sync API is live (authenticated).",
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    console.error("[api/sync] GET failed:", err);
    return NextResponse.json(
      { error: "Internal server error while reading CRM state." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  try {
    // Check header / session auth BEFORE parsing potentially large JSON payload
    const preAuthorized = await authorizeSyncRequest(request);
    const body = (await request.json()) as Record<string, unknown>;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const bodySecret = typeof body.secret === "string" ? body.secret : undefined;
    const authorized = preAuthorized || (await authorizeSyncRequest(request, bodySecret));
    if (!authorized) {
      return NextResponse.json(
        { error: "Unauthorized: Invalid sync secret key or admin session." },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    // Guard against accidental full wipe from empty {} payload
    const hasExpectedArray =
      Array.isArray(body.inventory) ||
      Array.isArray(body.inquiries) ||
      Array.isArray(body.matches) ||
      Array.isArray(body.owner_listings);
    if (!hasExpectedArray) {
      return NextResponse.json(
        { error: "Payload must include at least one CRM array (inventory, inquiries, matches, or owner_listings)." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const supabase = createServiceSupabaseClient() ?? (await createServerSupabaseClient());
    if (!supabase) {
      return NextResponse.json(
        { error: "Server misconfiguration: Supabase client is unavailable." },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }

    const inventory = Array.isArray(body.inventory) ? body.inventory : [];
    const inquiries = Array.isArray(body.inquiries) ? body.inquiries : [];
    const matches = Array.isArray(body.matches) ? body.matches : [];
    const owner_listings = Array.isArray(body.owner_listings) ? body.owner_listings : [];

    const updatedData = {
      updated_at: new Date().toISOString(),
      stats: {
        total_inquiries: inquiries.length,
        total_inventory: inventory.length,
        total_matches: matches.length,
        total_owners: owner_listings.length,
      },
      inventory,
      inquiries,
      matches,
      owner_listings,
    };

    const { error } = await supabase.from("portal_state").upsert(
      {
        id: "latest",
        data: updatedData,
        updated_at: updatedData.updated_at,
      },
      { onConflict: "id" }
    );

    if (error) {
      console.error("[api/sync] Supabase upsert error:", error);
      return NextResponse.json(
        { error: "Failed to persist CRM sync state." },
        { status: 502, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Sync completed successfully and saved to Supabase.",
        stats: updatedData.stats,
        updated_at: updatedData.updated_at,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    console.error("[api/sync] POST failed:", err);
    return NextResponse.json(
      { error: "Invalid request payload or sync failure." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }
}
