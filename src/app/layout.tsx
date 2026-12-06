import type { Metadata } from "next";
import Script from "next/script";
import { AttributionCapture } from "../components/AttributionCapture";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://nextprop4u.com"),
  title: "NextProp4U — Portal Hartanah KL & Selangor & Kalkulator Kewangan Malaysia",
  description:
    "Portal hartanah disahkan di Setapak, Wangsa Maju, Gombak, KL & Selangor lengkap dengan 7 kalkulator pinjaman DSR, kos beli rumah, duti setem MOT, deposit sewa dan MRTA/MLTA.",
  keywords: [
    "ejen hartanah setapak",
    "perunding hartanah setapak",
    "ejen hartanah wangsa maju",
    "perunding hartanah kuala lumpur",
    "ejen hartanah selangor",
    "jual rumah setapak wangsa maju",
    "rumah sewa setapak",
    "ejen hartanah petaling jaya",
    "ejen hartanah rawang",
    "ejen hartanah gombak",
    "semak kelayakan pinjaman perumahan",
    "dsr calculator malaysia",
    "ejen hartanah maxxan realty",
    "muhammad norafif maxxan realty",
    "beli rumah subsale kl selangor",
  ],
  authors: [{ name: "Muhammad Norafif" }],
  alternates: {
    canonical: "https://nextprop4u.com",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "Ejen Hartanah Setapak, Kuala Lumpur & Selangor | Muhammad Norafif (Maxxan Realty)",
    description:
      "Perunding Berdaftar Maxxan Realty. Konsultasi percuma semakan nilai pasaran JPPH dan had kelayakan pinjaman bank (DSR) di KL & Selangor. WhatsApp +6011-5868 3907.",
    url: "https://nextprop4u.com",
    siteName: "NextProp4U - Muhammad Norafif (Maxxan Realty)",
    images: [
      {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Muhammad Norafif - Perunding Berdaftar Maxxan Realty | NextProp4U (+6011-5868 3907)",
      },
    ],
    locale: "ms_MY",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ejen Hartanah Setapak, Kuala Lumpur & Selangor | Muhammad Norafif (Maxxan Realty)",
    description:
      "Perunding Berdaftar Maxxan Realty berpangkalan di Setapak, KL. Khidmat jual, beli dan sewa rumah seluruh KL & Selangor. Hubungi +6011-5868 3907.",
    images: ["/images/og-image.jpg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ms" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Hedvig+Letters+Serif:opsz@12..24&family=Geist:wght@400;500&family=Sofia+Sans+Extra+Condensed:wght@500&display=swap"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.add('js');`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "WebSite",
                  "@id": "https://nextprop4u.com/#website",
                  "url": "https://nextprop4u.com",
                  "name": "NextProp4U",
                  "description": "Portal Hartanah KL & Selangor serta 7 Kalkulator Kewangan Hartanah Malaysia",
                  "inLanguage": "ms-MY",
                  "potentialAction": {
                    "@type": "SearchAction",
                    "target": "https://nextprop4u.com/hartanah?q={search_term_string}",
                    "query-input": "required name=search_term_string",
                  },
                },
                {
          "@type": "ItemList",
          "@id": "https://nextprop4u.com/#calculators-nav",
          "name": "Koleksi Kalkulator Hartanah Malaysia",
          "description": "Koleksi alat kalkulator kewangan dan undang-undang hartanah percuma di Malaysia oleh NextProp4U.",
          "itemListElement": [
                    {
                              "@type": "SiteNavigationElement",
                              "position": 1,
                              "name": "Kalkulator Pinjaman Perumahan & DSR",
                              "url": "https://nextprop4u.com/kalkulator/pinjaman-perumahan",
                              "description": "Kira ansuran bulanan bank dan had nisbah komitmen hutang (DSR)."
                    },
                    {
                              "@type": "SiteNavigationElement",
                              "position": 2,
                              "name": "Kalkulator Anggaran Kos Beli Rumah",
                              "url": "https://nextprop4u.com/kalkulator/kos-beli-rumah",
                              "description": "Kira anggaran jumlah modal tunai sebenar: downpayment, duti setem MOT, kos guaman SRO 2023, dan yuran penilaian."
                    },
                    {
                              "@type": "SiteNavigationElement",
                              "position": 3,
                              "name": "Kalkulator Duti Setem (MOT) & Kos Guaman SPA",
                              "url": "https://nextprop4u.com/kalkulator/duti-setem-legal-fee",
                              "description": "Kira duti setem MOT bertingkat dan skala fi guaman SRO 2023."
                    },
                    {
                              "@type": "SiteNavigationElement",
                              "position": 4,
                              "name": "Kalkulator Deposit Sewa Rumah",
                              "url": "https://nextprop4u.com/kalkulator/deposit-sewa-rumah",
                              "description": "Kira anggaran deposit masuk rumah sewa 2+1+0.5, kad akses, utiliti, dan duti setem."
                    },
                    {
                              "@type": "SiteNavigationElement",
                              "position": 5,
                              "name": "Kalkulator Pulangan Sewa (Rental Yield)",
                              "url": "https://nextprop4u.com/kalkulator/rental-yield",
                              "description": "Kira Gross Rental Yield, Net Rental Yield, dan baki aliran tunai bulanan."
                    },
                    {
                              "@type": "SiteNavigationElement",
                              "position": 6,
                              "name": "Kalkulator Duti Setem Tenancy LHDN",
                              "url": "https://nextprop4u.com/kalkulator/tenancy-agreement",
                              "description": "Kira duti setem rasmi LHDN untuk mematikan surat perjanjian sewa rumah."
                    }
          ]
},
                {
                  "@type": ["RealEstateAgent", "LocalBusiness"],
                  "@id": "https://nextprop4u.com/#business",
                  "name": "NextProp4U - Muhammad Norafif (Maxxan Realty)",
                  "url": "https://nextprop4u.com",
                  "image": "https://nextprop4u.com/images/please_follow_my_picture_and_3de36cdc_2K.jpg",
                  "telephone": "+601158683907",
                  "priceRange": "RM 700 - RM 2,000,000",
                  "currenciesAccepted": "MYR",
                  "paymentAccepted": "Cash, Bank Transfer, Housing Loan",
                  "address": {
                    "@type": "PostalAddress",
                    "streetAddress": "Setapak",
                    "addressLocality": "Setapak",
                    "addressRegion": "Kuala Lumpur",
                    "postalCode": "53300",
                    "addressCountry": "MY",
                  },
                  "geo": {
                    "@type": "GeoCoordinates",
                    "latitude": 3.1931,
                    "longitude": 101.7068,
                  },
                  "openingHoursSpecification": [
                    {
                      "@type": "OpeningHoursSpecification",
                      "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
                      "opens": "08:00",
                      "closes": "22:00",
                    },
                  ],
                  "areaServed": [
                    { "@type": "AdministrativeArea", "name": "Setapak, Kuala Lumpur" },
                    { "@type": "AdministrativeArea", "name": "Wangsa Maju, Kuala Lumpur" },
                    { "@type": "AdministrativeArea", "name": "Kuala Lumpur" },
                    { "@type": "AdministrativeArea", "name": "Selangor" },
                    { "@type": "AdministrativeArea", "name": "Petaling Jaya" },
                    { "@type": "AdministrativeArea", "name": "Subang Jaya" },
                    { "@type": "AdministrativeArea", "name": "Gombak" },
                    { "@type": "AdministrativeArea", "name": "Rawang" },
                    { "@type": "AdministrativeArea", "name": "Ampang" },
                  ],
                  "makesOffer": [
                    {
                      "@type": "Offer",
                      "itemOffered": {
                        "@type": "Service",
                        "name": "Jual Hartanah & Rumah Subsale",
                        "description": "Pengurusan jualan hartanah di Kuala Lumpur dan Selangor tanpa sebarang caj pemasaran pendahuluan sehingga selesai Perjanjian Jual Beli (S&P / SPA).",
                      },
                    },
                    {
                      "@type": "Offer",
                      "itemOffered": {
                        "@type": "Service",
                        "name": "Carian & Beli Rumah Subsale",
                        "description": "Khidmat carian rumah, semakan kelayakan pinjaman bank dan rundingan S&P / SPA percuma untuk pembeli rumah sub-sale.",
                      },
                    },
                    {
                      "@type": "Offer",
                      "itemOffered": {
                        "@type": "Service",
                        "name": "Khidmat Sewa Rumah & Pengurusan Penyewa",
                        "description": "Saringan profil penyewa, penyediaan Tenancy Agreement dan urusan stamping LHDN lengkap.",
                      },
                    },
                    {
                      "@type": "Offer",
                      "itemOffered": {
                        "@type": "Service",
                        "name": "Semakan Kelayakan Pinjaman (DSR) & Nilai Pasaran JPPH",
                        "description": "Kiraan had kelayakan pinjaman perumahan bank dan rujukan nilai pasaran hartanah terkini.",
                      },
                    },
                  ],
                },
                {
                  "@type": "Person",
                  "@id": "https://nextprop4u.com/#person",
                  "name": "Muhammad Norafif",
                  "jobTitle": "Perunding Hartanah (Real Estate Negotiator)",
                  "worksFor": {
                    "@type": "RealEstateAgent",
                    "name": "Maxxan Realty Sdn Bhd",
                    "url": "https://maxxan.com.my",
                  },
                  "image": "https://nextprop4u.com/images/please_follow_my_picture_and_3de36cdc_2K.jpg",
                  "telephone": "+601158683907",
                  "url": "https://nextprop4u.com",
                },
              ],
            }),
          }}
        />
      </head>
      <body>
        <AttributionCapture />
        {children}
        {process.env.NEXT_PUBLIC_GTM_ID && (
          <Script id="gtm-loader" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${process.env.NEXT_PUBLIC_GTM_ID}');`}
          </Script>
        )}
        {process.env.NEXT_PUBLIC_META_PIXEL_ID && (
          <Script id="meta-pixel-loader" strategy="afterInteractive">
            {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${process.env.NEXT_PUBLIC_META_PIXEL_ID}');fbq('track','PageView');`}
          </Script>
        )}
        {process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID && (
          <Script id="tiktok-pixel-loader" strategy="afterInteractive">
            {`!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e};ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=i,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};var o=document.createElement("script");o.type="text/javascript",o.async=!0,o.src=i+"?sdkid="+e+"&lib="+t;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};ttq.load('${process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID}');ttq.page();}(window,document,'ttq');`}
          </Script>
        )}
        <Script id="hallmark-slots" strategy="afterInteractive">
          {`window.hallmarkSlots = (m) => { for (const [k, v] of Object.entries(m)) { const s = document.querySelector(\`[data-slot="\${k}"]\`); if (!s) continue; const im = new Image(); im.src = typeof v === 'string' ? v : v.src; im.alt = (typeof v === 'object' && v.alt) || s.dataset.alt || ''; s.querySelectorAll(':scope > img').forEach((o) => o.remove()); s.prepend(im); } };
          document.querySelectorAll('[data-slot] img').forEach((i) => { if (i.complete && !i.naturalWidth) i.remove(); else i.addEventListener('error', () => i.remove(), { once: true }); });`}
        </Script>
      </body>
    </html>
  );
}
