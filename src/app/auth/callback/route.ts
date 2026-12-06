import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

function sanitizeNextPath(raw: string | null): string {
  if (!raw) return "/dashboard";
  if (raw.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/\\") && !raw.includes("@")) {
    return raw;
  }
  return "/dashboard";
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = sanitizeNextPath(searchParams.get("next") ?? searchParams.get("redirectTo"));

  if (code) {
    const cookieStore = await cookies();
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseAnonKey) {
      const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet: Array<{ name: string; value: string; options?: any }>) {
            try {
              cookiesToSet.forEach(({ name, value, options }) =>
                cookieStore.set(name, value, options)
              );
            } catch {
              // The `setAll` method was called from a Server Component.
            }
          },
        },
      });

      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        const isLocalEnv = process.env.NODE_ENV === "development";
        const base = isLocalEnv ? origin : (process.env.NEXT_PUBLIC_SITE_URL || origin).replace(/\/$/, "");
        return NextResponse.redirect(`${base}${next}`);
      } else {
        const errorMsg = encodeURIComponent(error.message || "Pautan pengesahan tidak sah.");
        return NextResponse.redirect(`${origin}/login?error=auth_callback_failed&error_description=${errorMsg}`);
      }
    }
  }

  // Return the user to login with instructions
  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed&error_description=${encodeURIComponent("Pautan log masuk tidak sah atau telah tamat tempoh.")}`);
}
