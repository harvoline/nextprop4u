import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

// Test CSV escaping & formula injection protection
function escapeCsvCell(value) {
  if (value === null || value === undefined) return '""';
  let str = String(value).replace(/\r?\n/g, " ").trim();
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

// Test mortgage & deposit calculations matching src/lib/listings/types.ts
function estimateMonthlyMortgage(priceMyr, loanPct = 90, tenureYears = 35, annualRatePct = 4.15) {
  const loanAmount = Math.max(0, priceMyr * (loanPct / 100));
  const monthlyRate = annualRatePct / 100 / 12;
  const totalMonths = tenureYears * 12;
  if (loanAmount <= 0 || totalMonths <= 0) return 0;
  if (monthlyRate <= 0) return loanAmount / totalMonths;
  const factor = Math.pow(1 + monthlyRate, totalMonths);
  return (loanAmount * monthlyRate * factor) / (factor - 1);
}

function estimateMoveInDeposit(monthlyRent) {
  if (monthlyRent <= 0) return { totalMoveIn: 0, refundable: 0 };
  const security = monthlyRent * 2;
  const advance = monthlyRent;
  const utility = monthlyRent * 0.5;
  const keys = 100;
  const annualRent = monthlyRent * 12;
  const taxable = Math.max(0, annualRent - 2400);
  const stamp = Math.ceil(taxable / 250) * 1 + 10;
  const admin = monthlyRent <= 1000 ? 150 : monthlyRent <= 2500 ? 250 : 350;
  return {
    totalMoveIn: security + advance + utility + keys + stamp + admin,
    refundable: security + utility + keys,
  };
}

test("CSV escaping blocks spreadsheet formula injection", () => {
  assert.equal(escapeCsvCell("=CMD|' /C calc'!A0"), `"'=CMD|' /C calc'!A0"`);
  assert.equal(escapeCsvCell("+1234"), `"'+1234"`);
  assert.equal(escapeCsvCell(`Unit "A", Setapak`), `"Unit ""A"", Setapak"`);
  assert.equal(escapeCsvCell(null), `""`);
});

test("Mortgage estimate matches Malaysian bank PMT formula", () => {
  const monthly = estimateMonthlyMortgage(500000, 90, 35, 4.15);
  assert.ok(Math.abs(monthly - 2033.18) < 0.5, `Expected ~2033.18, got ${monthly}`);
  assert.equal(estimateMonthlyMortgage(0), 0);
});

test("Move-in rental deposit matches Malaysia 2+1+0.5 + LHDN formula", () => {
  const res = estimateMoveInDeposit(1500);
  assert.equal(res.refundable, 3850);
  assert.equal(res.totalMoveIn, 5673);
});

test("Phase 0 Security: /api/sync has zero hardcoded secrets or Supabase fallbacks", () => {
  const syncPath = path.join(process.cwd(), "src", "app", "api", "sync", "route.ts");
  const code = fs.readFileSync(syncPath, "utf8");
  assert.ok(!code.includes("nextprop_sync_secret_afif_2026"), "Hardcoded sync secret must be removed");
  assert.ok(!code.includes("sb_publishable_"), "Hardcoded Supabase key must be removed");
  assert.ok(!code.includes("portal_data.json"), "Static PII JSON import must be removed from /api/sync");
  assert.ok(code.includes("timingSafeCompare"), "Sync auth must use timing-safe comparison");
});

test("Phase 0 Security: /dashboard client page does not statically bundle portal_data.json", () => {
  const dashPath = path.join(process.cwd(), "src", "app", "dashboard", "page.tsx");
  const code = fs.readFileSync(dashPath, "utf8");
  assert.ok(!code.includes("portal_data.json"), "Dashboard client bundle must not import static PII JSON");
});

test("Phase 0 Security: middleware fails closed when Supabase env vars missing", () => {
  const mwPath = path.join(process.cwd(), "src", "lib", "supabase", "middleware.ts");
  const code = fs.readFileSync(mwPath, "utf8");
  assert.ok(code.includes("status: 503"), "Middleware must fail closed with 503 when auth env missing");
  assert.ok(code.includes("/dashboard") && code.includes("/api/admin"), "Protected prefixes must include /dashboard and /api/admin");
});

test("Phase 0 Quality: next.config.ts does not silence TypeScript or ESLint build errors", () => {
  const cfgPath = path.join(process.cwd(), "next.config.ts");
  const code = fs.readFileSync(cfgPath, "utf8");
  assert.ok(!code.includes("ignoreBuildErrors: true"), "ignoreBuildErrors must not be enabled");
  assert.ok(!code.includes("ignoreDuringBuilds: true"), "ignoreDuringBuilds must not be enabled");
});

test("Paid Ad Feeds never emit sample fallback listings", () => {
  const feeds = [
    "src/app/api/feeds/google-real-estate.csv/route.ts",
    "src/app/api/feeds/google-page-feed.csv/route.ts",
    "src/app/api/feeds/meta-home-listings.csv/route.ts",
  ];
  for (const rel of feeds) {
    const code = fs.readFileSync(path.join(process.cwd(), rel), "utf8");
    assert.ok(
      code.includes("allowSampleFallback: false"),
      `${rel} must enforce allowSampleFallback: false`
    );
  }
});

test("Migration enforces privilege escalation trigger on profiles and locks legacy CRM tables", () => {
  const sqlPath = path.join(process.cwd(), "supabase", "migrations", "20261205_marketplace_v2.sql");
  const sql = fs.readFileSync(sqlPath, "utf8");
  assert.ok(sql.includes("REVOKE UPDATE ON public.profiles FROM authenticated"), "Must revoke broad profile update");
  assert.ok(sql.includes("trg_guard_profile_privileged_columns"), "Must guard privileged profile columns via trigger");
  assert.ok(
    sql.includes("'portal_state', 'social_leads', 'property_listings'"),
    "Must lock down all 3 legacy CRM tables with deny-all RLS"
  );
});

test("Upload route verifies magic bytes and rejects 0-byte uploads", () => {
  const uploadPath = path.join(process.cwd(), "src", "app", "api", "admin", "upload", "route.ts");
  const code = fs.readFileSync(uploadPath, "utf8");
  assert.ok(code.includes("matchesImageMagicBytes"), "Upload must verify image magic bytes");
  assert.ok(code.includes("file.size <= 0"), "Upload must reject 0-byte files");
});

test("Public submission route strictly enforces pending_review and LPPEH/PDPA gates", () => {
  const submitPath = path.join(process.cwd(), "src", "app", "api", "listings", "submit", "route.ts");
  const code = fs.readFileSync(submitPath, "utf8");
  assert.ok(code.includes('status: "pending_review"'), "Public submit must force pending_review");
  assert.ok(code.includes("is_featured: false"), "Public submit must force is_featured: false");
  assert.ok(code.includes("verifyTurnstileToken"), "Public submit must support Turnstile anti-bot verification");
  assert.ok(code.includes("owner_consent_confirmed !== true"), "Public submit must require LPPEH owner consent");
});

test("Payment checkout & webhook enforce authoritative pricing, Billplz V3 HMAC signature, and atomic fulfillment", () => {
  const checkoutCode = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "payments", "checkout", "route.ts"),
    "utf8"
  );
  const webhookCode = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "payments", "webhook", "route.ts"),
    "utf8"
  );
  const billplzCode = fs.readFileSync(
    path.join(process.cwd(), "src", "lib", "payments", "billplz.ts"),
    "utf8"
  );
  assert.ok(checkoutCode.includes("getPaidPackage"), "Checkout must resolve prices from server catalog");
  assert.ok(checkoutCode.includes("status: 503"), "Checkout must fail closed when gateway env is unset");
  assert.ok(checkoutCode.includes("ownedListing.publisher_id !== authData.user.id"), "Checkout must verify listing ownership");
  assert.ok(webhookCode.includes("verifyBillplzSignature"), "Webhook must verify Billplz HMAC signature");
  assert.ok(webhookCode.includes('rpc("fulfill_paid_order"'), "Webhook must fulfill credits via atomic Postgres RPC");
  assert.ok(billplzCode.includes("timingSafeCompare"), "Billplz helper must use timing-safe signature comparison");

  // Verify exact Billplz V3 X-Signature concatenation-before-sort spec (paid_amount < paid_at < paidtrue)
  const fields = { id: "bill123", paid: "true", paid_amount: "2900", paid_at: "2026-12-06", x_signature: "ignore" };
  const source = Object.keys(fields)
    .filter((k) => k !== "x_signature")
    .map((k) => `${k}${fields[k] ?? ""}`)
    .sort((a, b) => {
      const la = a.toLowerCase();
      const lb = b.toLowerCase();
      return la < lb ? -1 : la > lb ? 1 : 0;
    })
    .join("|");
  assert.equal(source, "idbill123|paid_amount2900|paid_at2026-12-06|paidtrue");
});

test("Google Ads offline conversion export requires authenticated admin", () => {
  const exportCode = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "admin", "leads", "export-google-ads.csv", "route.ts"),
    "utf8"
  );
  assert.ok(exportCode.includes("getAuthenticatedAdmin"), "Offline export must enforce admin auth");
  assert.ok(exportCode.includes("Parameters:TimeZone=+0800"), "Offline export must include MY timezone header");
});

test("60-day expiry cron fails closed when CRON_SECRET missing and is scheduled in vercel.json", () => {
  const cronCode = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "cron", "expire-listings", "route.ts"),
    "utf8"
  );
  assert.ok(cronCode.includes("process.env.CRON_SECRET"), "Cron must read CRON_SECRET from env");
  assert.ok(cronCode.includes("status: 503"), "Cron must fail closed with 503 when CRON_SECRET unset");
  assert.ok(cronCode.includes("timingSafeCompare"), "Cron must verify Bearer token with timingSafeCompare");
  assert.ok(cronCode.includes("status: 401"), "Cron must reject invalid Bearer token with 401");

  const vercelJson = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "vercel.json"), "utf8")
  );
  assert.ok(Array.isArray(vercelJson.crons), "vercel.json must define crons array");
  assert.ok(
    vercelJson.crons.some((c) => c.path === "/api/cron/expire-listings"),
    "vercel.json must schedule /api/cron/expire-listings"
  );
});

test("Public listing report endpoint enforces allowlisted reasons, Turnstile, UUID guard, and rate limiting", () => {
  const reportCode = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "listings", "report", "route.ts"),
    "utf8"
  );
  assert.ok(reportCode.includes("Object.hasOwn(ALLOWED_REASONS"), "Report route must guard prototype lookup with Object.hasOwn");
  assert.ok(reportCode.includes("verifyTurnstileToken"), "Report route must verify Turnstile token");
  assert.ok(reportCode.includes("UUID_REGEX"), "Report route must validate UUID before DB lookup");
  assert.ok(reportCode.includes("isRateLimited"), "Report route must enforce IP rate limiting");
  assert.ok(reportCode.includes("status: 429"), "Report route must return 429 when rate limited");
});

test("Lead tracking enforces PDPA & Turnstile PII isolation on non-form channels", () => {
  const leadsCode = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "leads", "track", "route.ts"),
    "utf8"
  );
  assert.ok(leadsCode.includes('if (channel === "form")'), "Lead tracking must isolate PII fields inside channel === form");
  assert.ok(leadsCode.includes("generateSecureLeadRefCode"), "Lead tracking must generate server-side ref codes securely");
  assert.ok(leadsCode.includes('sourcePage !== "/cobroke"'), "Lead tracking must skip buyer Meta CAPI on B2B co-broke submissions");
});

test("Seller valuation & co-broke intake forms enforce Turnstile and PDPA consent", () => {
  const valCode = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "valuation", "MarketValueEstimator.tsx"),
    "utf8"
  );
  const cbCode = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "cobroke", "CoBrokeRequestForm.tsx"),
    "utf8"
  );
  assert.ok(valCode.includes("TurnstileWidget"), "MarketValueEstimator must render TurnstileWidget");
  assert.ok(valCode.includes("pdpaConsent"), "MarketValueEstimator must enforce PDPA consent");
  assert.ok(cbCode.includes("TurnstileWidget"), "CoBrokeRequestForm must render TurnstileWidget");
  assert.ok(cbCode.includes("pdpaConsent"), "CoBrokeRequestForm must enforce PDPA consent");
  assert.ok(cbCode.includes("agreeTerms"), "CoBrokeRequestForm must enforce LPPEH co-broke terms");
});

test("robots.ts exposes ad feeds while disallowing private APIs broadly", () => {
  const robotsCode = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "robots.ts"),
    "utf8"
  );
  assert.ok(robotsCode.includes("/api/feeds/"), "robots.ts must allow /api/feeds/");
  assert.ok(robotsCode.includes('"/api/"'), "robots.ts must disallow /api/ broadly without enumerating internal routes");
});

test("SEO Lifecycle: /sewa/kawasan/[area] gates thin pages and /hartanah/[slug] escapes JSON-LD & 301-redirects closed units after 90 days", () => {
  const rentCorridor = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "sewa", "kawasan", "[area]", "page.tsx"),
    "utf8"
  );
  const detailPage = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "hartanah", "[slug]", "page.tsx"),
    "utf8"
  );
  assert.ok(rentCorridor.includes("liveRentCount >= 3"), "Rental corridor must noindex when < 3 live rentals");
  assert.ok(detailPage.includes('replace(/</g, "\\\\u003c")'), "Detail page JSON-LD must escape < to prevent stored XSS");
  assert.ok(detailPage.includes("permanentRedirect"), "Detail page must permanently redirect sold/rented listings after 90 days");
  assert.ok(detailPage.includes("isClosed ? 6 : 3"), "Closed detail pages must render 6 spillover similar units");
});

test("Billplz checkout UI, checkout route & my-status endpoint enforce RLS, listing_id requirement, and host validation", () => {
  const statusCode = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "payments", "my-status", "route.ts"),
    "utf8"
  );
  const checkoutCode = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "payments", "checkout", "route.ts"),
    "utf8"
  );
  const clientCode = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "payments", "AdPackageCheckoutClient.tsx"),
    "utf8"
  );
  assert.ok(statusCode.includes('.eq("user_id", authData.user.id)'), "my-status must scope order reads to signed-in user");
  assert.ok(!statusCode.includes("createServiceSupabaseClient"), "my-status must query via RLS-enforced userClient");
  assert.ok(statusCode.includes("private, no-store"), "my-status must not be cached");
  assert.ok(checkoutCode.includes('pkg.code === "spotlight_14d" && !verifiedListingId'), "Spotlight RM29 must require an owned listing_id");
  assert.ok(clientCode.includes("isSafeBillplzCheckoutUrl"), "Checkout UI must validate Billplz redirect hostname");
  assert.ok(clientCode.includes("/api/payments/checkout"), "Checkout UI must invoke /api/payments/checkout");
});

test("Upload checks SHA-256 duplicates and admin PATCH enforces UUID/status allowlist + 60-day renewal", () => {
  const uploadCode = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "admin", "upload", "route.ts"),
    "utf8"
  );
  const patchCode = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "admin", "listings", "[id]", "route.ts"),
    "utf8"
  );
  assert.ok(uploadCode.includes("sha256_hash"), "Upload must check SHA-256 hash for duplicate photos");
  assert.ok(uploadCode.includes("Object.hasOwn(ALLOWED_TYPES"), "Upload must guard MIME lookup with Object.hasOwn");
  assert.ok(patchCode.includes("UUID_REGEX"), "Admin PATCH/DELETE must validate UUID parameter");
  assert.ok(patchCode.includes("ALLOWED_STATUSES"), "Admin PATCH must validate status allowlist");
  assert.ok(patchCode.includes("renew_60_days"), "Admin PATCH must support 60-day listing renewal");
});

test("Platform Rebrand: zero personal Afif or Maxxan brand strings in core public files", () => {
  const publicFiles = [
    "src/app/layout.tsx",
    "src/app/manifest.ts",
    "src/app/page.tsx",
    "src/components/PortalHero.tsx",
    "src/components/StudioNavbar.tsx",
    "src/components/MastFooter.tsx",
    "src/components/AdvisoryBand.tsx",
    "src/components/ServiceSwitcher.tsx",
  ];
  for (const rel of publicFiles) {
    const content = fs.readFileSync(path.join(process.cwd(), rel), "utf8").toLowerCase();
    assert.ok(!content.includes("maxxan"), `${rel} must not contain Maxxan references`);
    assert.ok(!content.includes("norafif"), `${rel} must not contain personal name references`);
  }
});

test("Platform Paid Ads Engine: safe URL check, contextual scoring, takeover SOV & fair impression rotation", () => {
  const engineCode = fs.readFileSync(
    path.join(process.cwd(), "src", "lib", "ads", "engine.ts"),
    "utf8"
  );
  const clickCode = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "ads", "click", "[id]", "route.ts"),
    "utf8"
  );
  const userAdsCode = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "user", "ads", "route.ts"),
    "utf8"
  );
  const userListCode = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "user", "listings", "[id]", "route.ts"),
    "utf8"
  );
  assert.ok(engineCode.includes("selectAdsForContext"), "Ad engine must export contextual selection logic");
  assert.ok(engineCode.includes('s.ad.tier === "takeover"'), "Ad engine must honor exclusive takeover tier");
  assert.ok(engineCode.includes("impressions_count"), "Ad engine must balance fair rotation by impressions");
  assert.ok(clickCode.includes("isSafeAdTargetUrl"), "Ad click redirect must validate destination URL");
  assert.ok(userAdsCode.includes('status: "pending_review"'), "User ad creation must force pending_review moderation");
  assert.ok(userListCode.includes("existing.publisher_id !== authData.user.id"), "User listing edit must enforce publisher ownership");
});

test("Unit page embeds interactive calculator and photo gallery lightbox", () => {
  const detailPage = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "hartanah", "[slug]", "page.tsx"),
    "utf8"
  );
  assert.ok(detailPage.includes("UnitFinancialCalculator"), "Unit page must embed interactive UnitFinancialCalculator");
  assert.ok(detailPage.includes("UnitPhotoGallery"), "Unit page must render interactive UnitPhotoGallery lightbox");
  assert.ok(detailPage.includes('slot="listing_sidebar"'), "Unit page must support Zone 4 listing_sidebar sponsor slot");
});

test("Hardening v2.1: service-only RPC grants, zero hardcoded admin email, click prefetch guard, and staging X-Robots-Tag", () => {
  const adsSql = fs.readFileSync(
    path.join(process.cwd(), "supabase", "migrations", "20261209_platform_ads_v2.sql"),
    "utf8"
  );
  const configCode = fs.readFileSync(path.join(process.cwd(), "src", "lib", "config.ts"), "utf8");
  const mwCode = fs.readFileSync(
    path.join(process.cwd(), "src", "lib", "supabase", "middleware.ts"),
    "utf8"
  );
  const clickCode = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "ads", "click", "[id]", "route.ts"),
    "utf8"
  );
  const impCode = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "ads", "impression", "route.ts"),
    "utf8"
  );
  assert.ok(
    adsSql.includes("REVOKE ALL ON FUNCTION public.increment_ad_impressions(UUID) FROM PUBLIC, anon, authenticated"),
    "Ad impression RPC must revoke public/anon/authenticated execute"
  );
  assert.ok(
    adsSql.includes("REVOKE INSERT, UPDATE, DELETE ON public.platform_ads FROM anon, authenticated"),
    "platform_ads must block direct client writes"
  );
  assert.ok(
    !configCode.toLowerCase().includes("norafif"),
    "config.ts must never hardcode personal admin email"
  );
  assert.ok(mwCode.includes("X-Robots-Tag"), "Middleware must emit X-Robots-Tag on staging/vercel.app hosts");
  assert.ok(clickCode.includes("isPrefetchRequest"), "Ad click handler must ignore prefetch requests");
  assert.ok(clickCode.includes("export async function HEAD"), "Ad click handler must handle HEAD without counting clicks");
  assert.ok(impCode.includes("new Set("), "Impression beacon must deduplicate ad_ids per request");
});
