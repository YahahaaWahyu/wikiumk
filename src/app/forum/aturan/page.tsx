import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { FORUM_RULES } from "@/lib/forum-data";

export const metadata: Metadata = {
  title: "Aturan Komunitas Forum",
  description: "Pedoman diskusi anonim dan etika berkomunitas di Forum PojokUMK.",
};

export default function ForumRulesPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main" tabIndex={-1} className="flex-1">
        <div className="mx-auto w-full max-w-[820px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
          <nav aria-label="Breadcrumb" className="text-[13px] text-muted">
            <Link
              href="/forum"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 transition-colors duration-150 hover:bg-fill hover:text-ink"
            >
              <ArrowLeft size={14} strokeWidth={1.6} aria-hidden="true" />
              <span>Kembali ke Forum</span>
            </Link>
          </nav>

          <header className="mt-4 border-b border-line pb-6">
            <div className="inline-flex items-center gap-2 text-[12px] font-medium text-brand-ink">
              <ShieldCheck size={15} strokeWidth={1.6} aria-hidden="true" />
              <span>Pedoman Komunitas</span>
            </div>
            <h1
              data-split="lines"
              data-intro
              className="mt-3 font-serif text-[30px] leading-[1.1] tracking-[-0.025em] text-ink sm:text-[38px]"
            >
              Aturan Komunitas
            </h1>
            <p className="mt-2 max-w-[54ch] text-[15px] text-muted">
              Seluruh pengguna forum PojokUMK wajib menjaga ruang diskusi tetap aman, sopan, dan bermanfaat.
            </p>
          </header>

          <ol
            data-reveal="up"
            data-intro
            data-delay="0.06"
            className="surface-card mt-8 divide-y divide-line rounded-2xl"
          >
            {FORUM_RULES.map((rule, idx) => (
              <li key={rule} className="flex gap-4 p-5 sm:p-6">
                <span className="font-mono text-[14px] font-medium tabular-nums text-brand-ink">
                  0{idx + 1}
                </span>
                <p className="text-[15px] leading-relaxed text-ink">{rule}</p>
              </li>
            ))}
          </ol>
        </div>
      </main>
      <Footer />
    </div>
  );
}
