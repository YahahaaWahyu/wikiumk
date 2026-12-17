import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { ArrowLeft, Plus, Users } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ForumLeftRail from "@/components/forum/ForumLeftRail";
import JoinButton from "@/components/forum/JoinButton";
import { optionalUserId } from "@/lib/api";
import { listForumCommunities } from "@/lib/forum";

export const metadata: Metadata = {
  title: "Komunitas c/ Forum",
  description: "Jelajahi seluruh komunitas f/ mahasiswa di Forum PojokUMK.",
};

export const instant = false;

export default async function CommunitiesDirectoryPage() {
  const userId = await optionalUserId(await headers());
  const communities = await listForumCommunities(userId);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main" tabIndex={-1} className="flex-1">
        <div className="mx-auto w-full max-w-[1360px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          <nav aria-label="Breadcrumb" className="text-[13px] text-muted">
            <Link
              href="/forum"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 transition-colors duration-150 hover:bg-fill hover:text-ink"
            >
              <ArrowLeft size={14} strokeWidth={1.6} aria-hidden="true" />
              <span>Forum</span>
            </Link>
          </nav>

          <header className="mt-4 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
            <div>
              <h1
                data-split="lines"
                data-intro
                className="font-serif text-[30px] leading-[1.1] tracking-[-0.025em] text-ink sm:text-[38px]"
              >
                Komunitas
              </h1>
              <p className="mt-2 max-w-[54ch] text-[15px] text-muted">
                Temukan ruang diskusi f/ sesuai topik kuliah, beasiswa, organisasi, maupun kehidupan kampus.
              </p>
            </div>
            <Link
              href="/f/baru"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-brand-hover"
            >
              <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>Buat Komunitas</span>
            </Link>
          </header>

          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start">
            <ForumLeftRail communities={communities} activePath="/f" />

            <section aria-label="Daftar komunitas">
              {communities.length === 0 ? (
                <div className="surface-card rounded-2xl px-6 py-12 text-center">
                  <p className="text-[15px] font-medium text-ink">Belum ada komunitas</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {communities.map((c, i) => (
                    <article
                      key={c.slug}
                      data-reveal="up"
                      data-delay={String(Math.min(i, 4) * 0.05)}
                      className="surface-card flex flex-col justify-between rounded-2xl p-6 transition-[border-color,box-shadow] duration-150 hover:border-line-strong hover:shadow-xs"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <Link
                            href={`/f/${c.slug}`}
                            className="group min-w-0"
                          >
                            <h2 className="font-serif text-[22px] leading-snug text-ink transition-colors duration-150 group-hover:text-brand-ink">
                              f/{c.slug}
                            </h2>
                            <p className="text-[13px] font-medium text-muted">{c.name}</p>
                          </Link>
                          <JoinButton
                            slug={c.slug}
                            joinedAwal={c.joined}
                            memberCountAwal={c.memberCount}
                            showCount={false}
                          />
                        </div>

                        <p className="mt-3 text-[14px] leading-relaxed text-muted">
                          {c.description}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-line pt-4 font-mono text-[12px] tabular-nums text-muted">
                        <span className="inline-flex items-center gap-1.5">
                          <Users size={13} strokeWidth={1.6} aria-hidden="true" />
                          <span>{c.memberCount.toLocaleString("id-ID")} anggota</span>
                        </span>
                        <span>{c.postCount.toLocaleString("id-ID")} postingan</span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
