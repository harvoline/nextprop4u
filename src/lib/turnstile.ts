export interface TurnstileResult {
  passed: boolean;
  enforced: boolean;
  error?: string;
}

/**
 * Verifies a Cloudflare Turnstile token via official Siteverify API.
 * Enforced strictly whenever TURNSTILE_SECRET_KEY is configured in environment variables.
 */
export async function verifyTurnstileToken(
  token: string | null | undefined,
  remoteIp?: string
): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    return { passed: true, enforced: false };
  }

  if (!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) {
    console.error(
      "[turnstile] Configuration mismatch: TURNSTILE_SECRET_KEY is set but NEXT_PUBLIC_TURNSTILE_SITE_KEY is missing."
    );
  }

  if (!token || !token.trim()) {
    return {
      passed: false,
      enforced: true,
      error: "Pengesahan keselamatan anti-bot (Turnstile) diperlukan.",
    };
  }

  try {
    const form = new URLSearchParams();
    form.append("secret", secret);
    form.append("response", token.trim());
    if (remoteIp && remoteIp !== "unknown") {
      form.append("remoteip", remoteIp);
    }

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: form.toString(),
      }
    );

    if (!res.ok) {
      return {
        passed: false,
        enforced: true,
        error: "Gagal mengesahkan token Turnstile.",
      };
    }

    const json = (await res.json()) as { success?: boolean; hostname?: string };
    if (json.success === true) {
      if (process.env.NODE_ENV === "production" && json.hostname && process.env.NEXT_PUBLIC_SITE_URL) {
        try {
          const expectedHost = new URL(process.env.NEXT_PUBLIC_SITE_URL).hostname.toLowerCase();
          const actualHost = json.hostname.toLowerCase();
          const matchesExpected =
            actualHost === expectedHost ||
            actualHost === `www.${expectedHost}` ||
            actualHost.endsWith(".vercel.app");
          if (!matchesExpected) {
            console.warn("[turnstile] Hostname mismatch:", actualHost, "expected:", expectedHost);
            return {
              passed: false,
              enforced: true,
              error: "Pengesahan keselamatan tidak sah bagi domain ini.",
            };
          }
        } catch {
          // Ignore malformed NEXT_PUBLIC_SITE_URL
        }
      }
      return { passed: true, enforced: true };
    }

    return {
      passed: false,
      enforced: true,
      error: "Pengesahan keselamatan gagal atau tamat tempoh. Sila cuba semula.",
    };
  } catch {
    return {
      passed: false,
      enforced: true,
      error: "Ralat sambungan semasa pengesahan keselamatan.",
    };
  }
}
