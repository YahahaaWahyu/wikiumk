import Link from "next/link";
import { ArrowUpRight, ShieldCheck, Users } from "lucide-react";
import JoinButton from "@/components/forum/JoinButton";
import { FORUM_RULES, type ForumCommunity } from "@/lib/forum-data";

export default function ForumRightRail({
  community,
  communities,
}: {
  community?: ForumCommunity | null;
  communities?: ForumCommunity[];
}) {
  if (community) {
    return (
      <aside className="space-y-6 lg:sticky lg:top-24">
        <section className="surface-card rounded-2xl p-5">
          <p className="text-[12px] font-medium text-muted">Tentang Komunitas</p>
          <h2 className="mt-2 font-serif text-[20px] leading-snug text-ink">
            f/{community.slug}
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-muted">
            {community.description}
          </p>

          <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4">
            <div>
              <dt className="text-[12px] text-muted">Anggota</dt>
              <dd className="mt-0.5 font-mono text-[16px] font-medium tabular-nums text-ink">
                {community.memberCount.toLocaleString("id-ID")}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-muted">Postingan</dt>
              <dd className="mt-0.5 font-mono text-[16px] font-medium tabular-nums text-ink">
                {community.postCount.toLocaleString("id-ID")}
              </dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-col gap-2 border-t border-line pt-4">
            <JoinButton
              slug={community.slug}
              joinedAwal={community.joined}
              memberCountAwal={community.memberCount}
              showCount={false}
            />
            <Link
              href={`/forum/baru?komunitas=${encodeURIComponent(community.slug)}`}
              className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-line bg-chrome/60 px-4 text-[13px] font-medium text-ink transition-colors duration-150 hover:bg-fill"
            >
              Buat Postingan di f/{community.slug}
            </Link>
          </div>
        </section>

        {community.rules.length > 0 && (
          <section className="surface-card rounded-2xl p-5">
            <div className="flex items-center gap-2 text-[12px] font-medium text-muted">
              <ShieldCheck size={15} strokeWidth={1.6} aria-hidden="true" />
              <span>Aturan f/{community.slug}</span>
            </div>
            <ol className="mt-3 space-y-2.5 text-[13px] leading-relaxed text-ink">
              {community.rules.map((rule, idx) => (
                <li key={rule} className="flex gap-2.5">
                  <span className="font-mono text-[12px] tabular-nums text-muted">
                    {idx + 1}.
                  </span>
                  <span>{rule}</span>
                </li>
              ))}
            </ol>
          </section>
        )}
      </aside>
    );
  }

  return (
    <aside className="space-y-6 lg:sticky lg:top-24">
      {communities && communities.length > 0 && (
        <section className="surface-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-[12px] font-medium text-muted">Komunitas Populer</p>
            <Link href="/f" className="text-[12px] font-medium text-brand-ink hover:underline">
              Lihat semua
            </Link>
          </div>
          <div className="mt-3 divide-y divide-line">
            {communities.slice(0, 4).map((c) => (
              <Link
                key={c.slug}
                href={`/f/${c.slug}`}
                className="group flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium text-ink transition-colors duration-150 group-hover:text-brand-ink">
                    f/{c.slug}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-muted">
                    <Users size={12} strokeWidth={1.6} aria-hidden="true" />
                    <span>{c.memberCount.toLocaleString("id-ID")} anggota</span>
                  </p>
                </div>
                <ArrowUpRight
                  size={14}
                  strokeWidth={1.6}
                  aria-hidden="true"
                  className="shrink-0 text-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
                />
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="surface-card rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <p className="text-[12px] font-medium text-muted">Aturan Singkat Forum</p>
          <Link href="/forum/aturan" className="text-[12px] font-medium text-brand-ink hover:underline">
            Lengkap
          </Link>
        </div>
        <ol className="mt-3 space-y-2 text-[13px] leading-relaxed text-muted">
          {FORUM_RULES.slice(0, 3).map((rule, idx) => (
            <li key={rule} className="flex gap-2">
              <span className="font-mono text-[12px] tabular-nums">{idx + 1}.</span>
              <span>{rule}</span>
            </li>
          ))}
        </ol>
      </section>
    </aside>
  );
}
