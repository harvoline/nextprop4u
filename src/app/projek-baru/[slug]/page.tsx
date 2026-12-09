import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StudioNavbar } from "../../../components/StudioNavbar";
import { MastFooter } from "../../../components/MastFooter";
import { RevealObserver } from "../../../components/RevealObserver";
import {
  DEVELOPER_PROJECTS,
  findProjectBySlug,
} from "../../../lib/projects/catalog";
import {
  estimateMonthlyMortgage,
  estimateMinSalaryDsr60,
} from "../../../lib/listings/types";
import { SITE_CONFIG, buildDirectWhatsAppUrl } from "../../../lib/config";
import {
  MapPin,
  CheckCircle2,
  Train,
  Calculator,
  MessageCircle,
  Sparkles,
  ShieldCheck,
} from "lucide-react";

export async function generateStaticParams() {
  return DEVELOPER_PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = findProjectBySlug(slug);
  if (!project) return { title: "Projek Tidak Ditemui | NextProp4U" };

  const title = `${project.name} (Dari RM ${project.priceFromMyr.toLocaleString("en-MY")}) | NextProp4U`;
  const url = `${SITE_CONFIG.url}/projek-baru/${project.slug}`;

  return {
    title,
    description: project.summary,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description: project.summary,
      url,
      type: "website",
      locale: "ms_MY",
      siteName: "NextProp4U",
      images: [{ url: project.coverImage, alt: project.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: project.summary,
      images: [project.coverImage],
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = findProjectBySlug(slug);
  if (!project) notFound();

  const estMonthly = estimateMonthlyMortgage(project.priceFromMyr, 90, 35, 4.15);
  const minSalary = estimateMinSalaryDsr60(estMonthly);

  const projectWhatsappUrl = buildDirectWhatsAppUrl(
    `Hai Pasukan NextProp4U, saya berminat mendapatkan e-brochure, pelan lantai & semakan kelayakan bagi projek "${project.name}" (${project.area}, bermula RM ${project.priceFromMyr.toLocaleString(
      "en-MY"
    )}) di NextProp4U.`
  );

  return (
    <div id="top">
      <RevealObserver />
      <StudioNavbar whatsappUrl={projectWhatsappUrl} />

      <main id="main" className="studio-section--paper studio-section min-h-screen">
        <div className="container pt-8 md:pt-12 pb-16">
          <nav className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-muted)] mb-6" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-[var(--color-ink)]">Laman Utama</Link>
            <span>/</span>
            <Link href="/projek-baru" className="hover:text-[var(--color-ink)]">Projek Baharu</Link>
            <span>/</span>
            <span className="text-[var(--color-ink)] font-medium">{project.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-6">
              <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-slate-900 shadow-lg">
                <Image
                  src={project.coverImage}
                  alt={project.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-cover"
                />
                <div className="absolute top-4 left-4 flex gap-2">
                  <span className="px-3 py-1 rounded text-xs font-semibold bg-teal-700 text-white">
                    Dijangka Siap {project.completionYear}
                  </span>
                  <span className="px-3 py-1 rounded text-xs font-semibold bg-white/95 text-slate-900">
                    {project.tenure}
                  </span>
                </div>
              </div>

              <div className="sheet p-6 sm:p-8 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] space-y-6">
                <div>
                  <div className="text-xs font-semibold text-teal-800 inline-flex items-center gap-1 mb-2">
                    <MapPin className="w-3.5 h-3.5" />
                    {project.area}, {project.state}
                  </div>
                  <h1
                    style={{ maxWidth: "none" }}
                    className="font-display text-2xl sm:text-3xl text-[var(--color-ink)] m-0 font-normal max-w-none"
                  >
                    {project.name}
                  </h1>
                  <p className="text-sm text-[var(--color-ink-2)] mt-3 mb-0 leading-relaxed">
                    {project.summary}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-[var(--color-rule)]/70 text-xs">
                  <div className="p-3 rounded-lg bg-[var(--color-paper-2)]">
                    <div className="text-[var(--color-muted)]">Keluasan Unit</div>
                    <strong className="text-[var(--color-ink)] text-sm">{project.sqftRange}</strong>
                  </div>
                  <div className="p-3 rounded-lg bg-[var(--color-paper-2)]">
                    <div className="text-[var(--color-muted)]">Susun Atur</div>
                    <strong className="text-[var(--color-ink)] text-sm">{project.bedroomRange}</strong>
                  </div>
                  <div className="p-3 rounded-lg bg-[var(--color-paper-2)]">
                    <div className="text-[var(--color-muted)]">Pegangan</div>
                    <strong className="text-[var(--color-ink)] text-sm">{project.tenure}</strong>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-[var(--color-rule)]/70">
                  <h2 className="font-display text-xl text-[var(--color-ink)] m-0 font-normal flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-teal-700" />
                    Pakej Promosi Pemaju
                  </h2>
                  <ul className="space-y-2 m-0 pl-0 list-none text-sm text-[var(--color-ink-2)]">
                    {project.perks.map((perk) => (
                      <li key={perk} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3 pt-4 border-t border-[var(--color-rule)]/70">
                  <h2 className="font-display text-xl text-[var(--color-ink)] m-0 font-normal">
                    Kelebihan Lokasi &amp; Kemudahan
                  </h2>
                  <ul className="space-y-2 m-0 pl-0 list-none text-sm text-[var(--color-ink-2)]">
                    {project.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    <span className="text-xs font-semibold text-[var(--color-muted)] inline-flex items-center gap-1">
                      <Train className="w-3.5 h-3.5" />
                      Akses Utama:
                    </span>
                    {project.transitAccess.map((t) => (
                      <span
                        key={t}
                        className="px-2.5 py-1 rounded bg-[var(--color-paper-2)] text-xs text-[var(--color-ink)]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Conversion Card */}
            <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
              <div
                className="rounded-xl p-6 text-white shadow-xl space-y-4"
                style={{ background: "linear-gradient(135deg, #1e293b 0%, #020617 100%)" }}
              >
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-300 block mb-1">
                    Harga Bermula Dari
                  </span>
                  <div className="font-display text-3xl sm:text-4xl font-medium text-white tabular-nums">
                    RM {project.priceFromMyr.toLocaleString("en-MY")}
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-white/10 border border-white/15 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-300">Anggaran Ansuran (90%, 35 thn):</span>
                    <strong className="tabular-nums">~RM {Math.round(estMonthly).toLocaleString("en-MY")}/bln</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-300">Gaji Bersih Min. (DSR 60%):</span>
                    <strong className="text-teal-300 tabular-nums">~RM {Math.round(minSalary).toLocaleString("en-MY")}/bln</strong>
                  </div>
                  <Link
                    href="/kalkulator/kos-beli-rumah"
                    className="pt-2 border-t border-white/15 flex items-center gap-1.5 text-[11px] text-teal-200 hover:text-white font-medium"
                  >
                    <Calculator className="w-3.5 h-3.5" />
                    Simulasi Kos Tunai Projek Baru (Free SPA/MOT) →
                  </Link>
                </div>

                <a
                  href={projectWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Minta E-Brochure &amp; Temujanji Galeri
                </a>
              </div>

              <div className="sheet p-4 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] text-xs text-[var(--color-muted)] space-y-1.5">
                <div className="font-semibold text-emerald-800 inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Konsultasi Percuma Pembeli Projek Baharu
                </div>
                <p className="m-0 leading-relaxed">
                  Tiada caj komisen dikenakan kepada pembeli projek pemaju. Semakan kelayakan pinjaman bank &amp; LPPSA dibantu sehingga surat tawaran (LO).
                </p>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <MastFooter whatsappUrl={projectWhatsappUrl} />
    </div>
  );
}
