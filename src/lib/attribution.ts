"use client";

export interface AttributionData {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  gclid?: string;
  fbclid?: string;
  ttclid?: string;
  fbp?: string;
  fbc?: string;
}

const STORAGE_KEY = "np4u_attribution_v1";

function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : undefined;
}

export function captureAttributionFromUrl(): AttributionData {
  if (typeof window === "undefined") return {};

  const existing = getStoredAttribution();
  const params = new URLSearchParams(window.location.search);

  const keys: Array<keyof AttributionData> = [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_term",
    "utm_content",
    "gclid",
    "fbclid",
    "ttclid",
  ];

  const updated: AttributionData = { ...existing };
  let changed = false;

  for (const key of keys) {
    const val = params.get(key);
    if (val && val.trim()) {
      updated[key] = val.trim().slice(0, 150);
      changed = true;
    }
  }

  const fbp = readCookie("_fbp");
  const fbc = readCookie("_fbc");
  if (fbp) updated.fbp = fbp;
  if (fbc) updated.fbc = fbc;

  if (changed) {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      document.cookie = `${STORAGE_KEY}=${encodeURIComponent(
        JSON.stringify(updated)
      )}; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax`;
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  return updated;
}

export function getStoredAttribution(): AttributionData {
  if (typeof window === "undefined") return {};
  try {
    const rawSession = window.sessionStorage.getItem(STORAGE_KEY);
    if (rawSession) {
      return JSON.parse(rawSession) as AttributionData;
    }
    const rawCookie = readCookie(STORAGE_KEY);
    if (rawCookie) {
      return JSON.parse(rawCookie) as AttributionData;
    }
  } catch {
    // Ignore malformed JSON
  }
  return {};
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    ttq?: { track?: (...args: unknown[]) => void };
  }
}

export function fireClientAdEvent(
  eventName: "view_listing" | "whatsapp_click" | "lead_form_submit",
  params: {
    listingId?: string;
    listingTitle?: string;
    priceMyr?: number;
    eventId?: string;
    refCode?: string;
  }
) {
  if (typeof window === "undefined") return;

  try {
    if (typeof window.gtag === "function") {
      if (eventName === "view_listing" && params.listingId) {
        window.gtag("event", "view_item", {
          currency: "MYR",
          value: params.priceMyr || 0,
          items: [
            {
              id: params.listingId,
              item_id: params.listingId,
              item_name: params.listingTitle || "Property Listing",
              price: params.priceMyr || 0,
            },
          ],
        });
      } else {
        window.gtag("event", eventName, {
          event_category: "lead",
          listing_id: params.listingId,
          ref_code: params.refCode,
          value: params.priceMyr || 0,
          currency: "MYR",
        });
      }
    }

    if (typeof window.fbq === "function") {
      const fbOptions = params.eventId ? { eventID: params.eventId } : undefined;
      if (eventName === "view_listing" && params.listingId) {
        window.fbq(
          "track",
          "ViewContent",
          {
            content_ids: [params.listingId],
            content_type: "home_listing",
            content_name: params.listingTitle,
            value: params.priceMyr || 0,
            currency: "MYR",
          },
          fbOptions
        );
      } else if (eventName === "whatsapp_click") {
        window.fbq(
          "track",
          "Contact",
          {
            content_ids: params.listingId ? [params.listingId] : undefined,
            content_type: "home_listing",
            currency: "MYR",
          },
          fbOptions
        );
      } else if (eventName === "lead_form_submit") {
        window.fbq(
          "track",
          "Lead",
          {
            content_ids: params.listingId ? [params.listingId] : undefined,
            content_type: "home_listing",
            currency: "MYR",
          },
          fbOptions
        );
      }
    }

    if (window.ttq && typeof window.ttq.track === "function") {
      const ttEvent =
        eventName === "view_listing"
          ? "ViewContent"
          : eventName === "whatsapp_click"
          ? "Contact"
          : "SubmitForm";
      window.ttq.track(ttEvent, {
        content_id: params.listingId,
        content_name: params.listingTitle,
        value: params.priceMyr || 0,
        currency: "MYR",
      });
    }
  } catch {
    // Non-blocking ad tracking
  }
}
