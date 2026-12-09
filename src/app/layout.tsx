import type { Metadata } from "next";
import Script from "next/script";
import { AttributionCapture } from "../components/AttributionCapture";
import { SITE_CONFIG, isStagingEnvironment } from "../lib/config";
import "./globals.css";

const IS_STAGING = isStagingEnvironment();

const GTM_ID =
  !IS_STAGING && process.env.NEXT_PUBLIC_GTM_ID && /^GTM-[A-Z0-9]+$/i.test(process.env.NEXT_PUBLIC_GTM_ID)
    ? process.env.NEXT_PUBLIC_GTM_ID
    : null;
const META_PIXEL_ID =
  !IS_STAGING && process.env.NEXT_PUBLIC_META_PIXEL_ID && /^\d{6,20}$/.test(process.env.NEXT_PUBLIC_META_PIXEL_ID)
    ? process.env.NEXT_PUBLIC_META_PIXEL_ID
    : null;
const TIKTOK_PIXEL_ID =
  !IS_STAGING && process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID && /^[A-Z0-9]{10,32}$/i.test(process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID)
    ? process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID
    : null;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: "NextProp4U — Portal Hartanah Malaysia & Kalkulator Kewangan",
  description:
    "Platform hartanah disahkan Malaysia untuk beli, jual, sewa dan projek baharu lengkap dengan 7 kalkulator pinjaman DSR, kos beli rumah, duti setem MOT, deposit sewa dan MRTA/MLTA.",
  keywords: [
    "portal hartanah malaysia",
    "rumah untuk dijual kl selangor",
    "rumah sewa kuala lumpur selangor",
    "projek perumahan baharu malaysia",
    "kondominium setapak wangsa maju",
    "kalkulator pinjaman perumahan dsr",
    "kalkulator duti setem mot 2026",
    "kalkulator kos beli rumah pertama",
    "kalkulator deposit sewa rumah",
    "semak nilai pasaran rumah jpph",
    "iklan hartanah percuma malaysia",
    "beli rumah subsale kl selangor",
  ],
  authors: [{ name: "NextProp4U" }],
  alternates: {
    canonical: SITE_CONFIG.url,
  },
  robots: IS_STAGING
    ? { index: false, follow: false }
    : {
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
    title: "NextProp4U — Portal Hartanah Malaysia & Kalkulator Kewangan",
    description:
      "Cari hartanah disahkan untuk keluarga, profesional & pelabur di Malaysia lengkap dengan 7 kalkulator kewangan hartanah percuma.",
    url: SITE_CONFIG.url,
    siteName: "NextProp4U",
    images: [
      {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "NextProp4U — Portal Hartanah & Kalkulator Kewangan Malaysia",
      },
    ],
    locale: "ms_MY",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "NextProp4U — Portal Hartanah Malaysia & Kalkulator Kewangan",
    description:
      "Platform carian hartanah beli, sewa & projek baharu lengkap dengan 7 kalkulator DSR, MOT dan kos beli rumah.",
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
                  "@id": `${SITE_CONFIG.url}/#website`,
                  url: SITE_CONFIG.url,
                  name: "NextProp4U",
                  description:
                    "Portal Hartanah Malaysia serta 7 Kalkulator Kewangan Hartanah Percuma",
                  inLanguage: "ms-MY",
                  potentialAction: {
                    "@type": "SearchAction",
                    target: `${SITE_CONFIG.url}/hartanah?q={search_term_string}`,
                    "query-input": "required name=search_term_string",
                  },
                },
                {
                  "@type": "Organization",
                  "@id": `${SITE_CONFIG.url}/#organization`,
                  name: "NextProp4U",
                  url: SITE_CONFIG.url,
                  logo: `${SITE_CONFIG.url}/images/og-image.jpg`,
                  contactPoint: {
                    "@type": "ContactPoint",
                    telephone: `+${SITE_CONFIG.whatsappNumber}`,
                    contactType: "customer service",
                    areaServed: "MY",
                    availableLanguage: ["ms", "en"],
                  },
                },
                {
                  "@type": "ItemList",
                  "@id": `${SITE_CONFIG.url}/#calculators-nav`,
                  name: "Koleksi 7 Kalkulator Hartanah Malaysia",
                  description:
                    "Koleksi alat kalkulator kewangan dan undang-undang hartanah percuma di Malaysia oleh NextProp4U.",
                  itemListElement: [
                    {
                      "@type": "SiteNavigationElement",
                      position: 1,
                      name: "Kalkulator Pinjaman Perumahan & DSR",
                      url: `${SITE_CONFIG.url}/kalkulator/pinjaman-perumahan`,
                    },
                    {
                      "@type": "SiteNavigationElement",
                      position: 2,
                      name: "Kalkulator Anggaran Kos Beli Rumah",
                      url: `${SITE_CONFIG.url}/kalkulator/kos-beli-rumah`,
                    },
                    {
                      "@type": "SiteNavigationElement",
                      position: 3,
                      name: "Kalkulator Duti Setem (MOT) & Kos Guaman SPA",
                      url: `${SITE_CONFIG.url}/kalkulator/duti-setem-legal-fee`,
                    },
                    {
                      "@type": "SiteNavigationElement",
                      position: 4,
                      name: "Kalkulator Deposit Sewa Rumah",
                      url: `${SITE_CONFIG.url}/kalkulator/deposit-sewa-rumah`,
                    },
                    {
                      "@type": "SiteNavigationElement",
                      position: 5,
                      name: "Kalkulator Pulangan Sewa (Rental Yield)",
                      url: `${SITE_CONFIG.url}/kalkulator/rental-yield`,
                    },
                    {
                      "@type": "SiteNavigationElement",
                      position: 6,
                      name: "Kalkulator Duti Setem Tenancy LHDN",
                      url: `${SITE_CONFIG.url}/kalkulator/tenancy-agreement`,
                    },
                    {
                      "@type": "SiteNavigationElement",
                      position: 7,
                      name: "Kalkulator Perbandingan MRTA/MRTT vs MLTA/MLTT",
                      url: `${SITE_CONFIG.url}/kalkulator/mrta-mlta`,
                    },
                  ],
                },
              ],
            }).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body>
        <AttributionCapture />
        {children}
        {GTM_ID && (
          <Script id="gtm-loader" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(GTM_ID)});`}
          </Script>
        )}
        {META_PIXEL_ID && (
          <Script id="meta-pixel-loader" strategy="afterInteractive">
            {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',${JSON.stringify(META_PIXEL_ID)});fbq('track','PageView');`}
          </Script>
        )}
        {TIKTOK_PIXEL_ID && (
          <Script id="tiktok-pixel-loader" strategy="afterInteractive">
            {`!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e};ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=i,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};var o=document.createElement("script");o.type="text/javascript",o.async=!0,o.src=i+"?sdkid="+e+"&lib="+t;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};ttq.load(${JSON.stringify(TIKTOK_PIXEL_ID)});ttq.page();}(window,document,'ttq');`}
          </Script>
        )}
      </body>
    </html>
  );
}
