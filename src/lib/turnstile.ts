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

    const json = (await res.json()) as { success?: boolean };
    if (json.success === true) {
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
