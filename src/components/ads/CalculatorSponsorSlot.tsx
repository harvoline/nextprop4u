import { getActiveAdsForSlot } from "../../lib/ads/engine";
import { PlatformAdSlot } from "./PlatformAdSlot";

/**
 * Server component rendering the contextually matched sponsor banner for a specific calculator.
 * - Mortgage DSR / MRTA-MLTA / Rental Yield -> Banking, Mortgage & Takaful partners
 * - Stamp Duty / Buying Cost -> Conveyancing Law Firm partners
 * - Rental Deposit / Tenancy Agreement -> Movers, Internet & Furnishing partners
 */
export async function CalculatorSponsorSlot({
  calculator,
  purpose = "all",
}: {
  calculator: string;
  purpose?: "all" | "sale" | "rent";
}) {
  const { ads, isLivePaid } = await getActiveAdsForSlot(
    { slot: "calculator_partner", calculator, purpose, limit: 1 },
    { allowHouseFallback: true }
  );

  if (ads.length === 0) return null;

  return <PlatformAdSlot slot="calculator_partner" ads={ads} isLivePaid={isLivePaid} />;
}
