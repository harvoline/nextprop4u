import crypto from "crypto";
import { timingSafeCompare } from "../supabase/server";

/**
 * Verifies Billplz V3 Callback X-Signature per official Billplz specification:
 * 1. Construct `${key}${value}` for every field excluding `x_signature`
 * 2. Sort the concatenated strings ascending case-insensitively
 * 3. Join with `|` and compute HMAC-SHA256 using X-Signature Key
 */
export function buildBillplzSignatureSource(fields: Record<string, string>): string {
  return Object.keys(fields)
    .filter((k) => k !== "x_signature")
    .map((k) => `${k}${fields[k] ?? ""}`)
    .sort((a, b) => {
      const la = a.toLowerCase();
      const lb = b.toLowerCase();
      return la < lb ? -1 : la > lb ? 1 : 0;
    })
    .join("|");
}

export function verifyBillplzSignature(
  fields: Record<string, string>,
  xSignatureKey: string
): boolean {
  const providedSig = fields.x_signature;
  if (!providedSig) return false;

  const sourceString = buildBillplzSignatureSource(fields);
  const expectedSig = crypto
    .createHmac("sha256", xSignatureKey)
    .update(sourceString, "utf8")
    .digest("hex");

  return timingSafeCompare(providedSig.toLowerCase(), expectedSig.toLowerCase());
}
