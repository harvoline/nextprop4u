import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { StudioNavbar } from "../../components/StudioNavbar";
import { MastFooter } from "../../components/MastFooter";
import { RevealObserver } from "../../components/RevealObserver";
import { AccountPortalClient } from "../../components/account/AccountPortalClient";
import { buildDirectWhatsAppUrl } from "../../lib/config";

export const metadata: Metadata = {
  title: "Akaun & Pengurusan Iklan Saya | NextProp4U",
  description:
    "Urus penyenaraian hartanah anda, sunting harga & status, pantau statistik klik WhatsApp, dan kendalikan kempen iklan berbayar di portal NextProp4U.",
  robots: { index: false, follow: false },
};

export default function AccountPortalPage() {
  const generalWhatsappUrl = buildDirectWhatsAppUrl(
    "Hai Pasukan NextProp4U, saya memerlukan bantuan berkenaan pengurusan akaun atau kempen iklan saya."
  );

  return (
    <div id="top">
      <RevealObserver />
      <StudioNavbar whatsappUrl={generalWhatsappUrl} />

      <main id="main" className="studio-section--paper studio-section min-h-screen">
        <div className="container pt-8 md:pt-12 pb-16">
          <nav
            className="flex items-center gap-2 text-xs text-[var(--color-muted)] mb-6"
            aria-label="Breadcrumb"
          >
            <Link href="/" className="hover:text-[var(--color-ink)]">
              Laman Utama
            </Link>
            <span>/</span>
            <span className="text-[var(--color-ink)] font-medium">
              Akaun &amp; Urus Iklan
            </span>
          </nav>

          <Suspense
            fallback={
              <div className="sheet p-12 text-center text-xs text-[var(--color-muted)]">
                Memuatkan papan pemuka akaun...
              </div>
            }
          >
            <AccountPortalClient />
          </Suspense>
        </div>
      </main>

      <MastFooter whatsappUrl={generalWhatsappUrl} />
    </div>
  );
}
