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
