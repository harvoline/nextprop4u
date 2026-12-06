"use client";

import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        opts: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
          theme?: "light" | "dark" | "auto";
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

interface TurnstileWidgetProps {
  onToken: (token: string) => void;
  resetKey?: number;
}

/**
 * Renders the Cloudflare Turnstile widget automatically when NEXT_PUBLIC_TURNSTILE_SITE_KEY is set.
 * Renders nothing when Turnstile is not yet configured in environment variables.
 */
export function TurnstileWidget({ onToken, resetKey = 0 }: TurnstileWidgetProps) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!siteKey || !containerRef.current) return;

    let cancelled = false;
    setLoadError(false);

    const mountWidget = () => {
      if (cancelled || !containerRef.current || !window.turnstile) return;
      if (widgetIdRef.current) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Ignore removal race
        }
        widgetIdRef.current = null;
      }

      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        theme: "light",
        callback: (token) => {
          setLoadError(false);
          onToken(token);
        },
        "expired-callback": () => onToken(""),
        "error-callback": () => {
          onToken("");
          setLoadError(true);
        },
      });
    };

    const handleScriptError = () => {
      if (!cancelled) {
        onToken("");
        setLoadError(true);
      }
    };

    if (window.turnstile) {
      mountWidget();
    } else {
      const existing = document.querySelector<HTMLScriptElement>(
        'script[data-turnstile="true"]'
      );
      if (existing) {
        existing.addEventListener("load", mountWidget, { once: true });
        existing.addEventListener("error", handleScriptError, { once: true });
      } else {
        const script = document.createElement("script");
        script.src =
          "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.dataset.turnstile = "true";
        script.addEventListener("load", mountWidget, { once: true });
        script.addEventListener("error", handleScriptError, { once: true });
        document.head.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Ignore cleanup errors
        }
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, onToken, resetKey]);

  if (!siteKey) return null;

  return (
    <div className="my-2">
      <div ref={containerRef} />
      {loadError && (
        <p className="text-[11px] text-rose-700 mt-1 mb-0">
          Gagal memuatkan pengesahan anti-bot. Sila semak sambungan atau muat semula halaman.
        </p>
      )}
    </div>
  );
}
