import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getAdminEmails } from "../config";

const PROTECTED_PREFIXES = ["/dashboard", "/api/admin"];

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const pathname = request.nextUrl.pathname;
  const isProtectedPath = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );
  const isAuthPath = pathname.startsWith("/login");

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Fail closed for protected routes whenever auth configuration is missing
  if (!supabaseUrl || !supabaseAnonKey) {
    if (isProtectedPath) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json(
          { error: "Authentication service is not configured." },
          { status: 503 }
        );
      }
      return new NextResponse("Authentication service is not configured.", {
        status: 503,
      });
    }
    return supabaseResponse;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(
        cookiesToSet: Array<{
          name: string;
          value: string;
          options?: Record<string, unknown>;
        }>
      ) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const allowedEmails = getAdminEmails();
  const isAuthorized = Boolean(
    user?.email && allowedEmails.includes(user.email.toLowerCase())
  );

  if (isProtectedPath && (!user || !isAuthorized)) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(url);
  }

  if (user && isAuthPath) {
    const rawRedirect = request.nextUrl.searchParams.get("redirectTo") || "";
    const isSafeRelative =
      rawRedirect.startsWith("/") &&
      !rawRedirect.startsWith("//") &&
      !rawRedirect.startsWith("/\\");

    if (isAuthorized) {
      const url = request.nextUrl.clone();
      url.pathname = isSafeRelative ? rawRedirect.split("?")[0] : "/dashboard";
      url.search = "";
      return NextResponse.redirect(url);
    }
    if (isSafeRelative && (rawRedirect.startsWith("/iklan") || rawRedirect.startsWith("/publish"))) {
      const url = request.nextUrl.clone();
      url.pathname = rawRedirect.split("?")[0];
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}
