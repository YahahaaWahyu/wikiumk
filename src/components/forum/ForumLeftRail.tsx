import Link from "next/link";
import { Compass, Flame, Home, Plus, ShieldAlert, Users } from "lucide-react";
import type { ForumCommunity } from "@/lib/forum-data";

export default function ForumLeftRail({
  communities,
  activePath = "/forum",
  activeSort,
  activeCommunity,
}: {
  communities: ForumCommunity[];
  activePath?: string;
  activeSort?: string;
  activeCommunity?: string;
}) {
  const joinedCommunities = communities.filter((c) => c.joined);

  return (
    <aside className="hidden space-y-6 lg:sticky lg:top-24 lg:block">
      <nav aria-label="Navigasi forum" className="space-y-1">
        <Link
          href="/forum"
          className={`flex h-9 items-center gap-2.5 rounded-xl px-3 text-[13px] font-medium transition-colors duration-150 ${
            activePath === "/forum" && activeSort !== "top"
              ? "bg-fill text-ink"
              : "text-muted hover:bg-chrome hover:text-ink"
          }`}
        >
          <Home size={15} strokeWidth={1.6} aria-hidden="true" />
          <span>Beranda Forum</span>
        </Link>

        <Link
          href="/forum?sort=top"
          className={`flex h-9 items-center gap-2.5 rounded-xl px-3 text-[13px] font-medium transition-colors duration-150 ${
            activePath === "/forum" && activeSort === "top"
              ? "bg-fill text-ink"
              : "text-muted hover:bg-chrome hover:text-ink"
          }`}
        >
          <Flame size={15} strokeWidth={1.6} aria-hidden="true" />
          <span>Populer</span>
        </Link>

        <Link
          href="/f"
          className={`flex h-9 items-center gap-2.5 rounded-xl px-3 text-[13px] font-medium transition-colors duration-150 ${
            activePath === "/f"
              ? "bg-fill text-ink"
              : "text-muted hover:bg-chrome hover:text-ink"
          }`}
        >
          <Compass size={15} strokeWidth={1.6} aria-hidden="true" />
          <span>Semua Komunitas</span>
        </Link>

        <Link
          href="/forum/aturan"
          className={`flex h-9 items-center gap-2.5 rounded-xl px-3 text-[13px] font-medium transition-colors duration-150 ${
            activePath === "/forum/aturan"
              ? "bg-fill text-ink"
              : "text-muted hover:bg-chrome hover:text-ink"
          }`}
        >
          <ShieldAlert size={15} strokeWidth={1.6} aria-hidden="true" />
          <span>Aturan Forum</span>
        </Link>
      </nav>

      <div className="border-t border-line pt-5">
        <Link
          href="/f/baru"
          className="mb-4 flex h-9 items-center gap-2.5 rounded-xl border border-line bg-surface px-3 text-[13px] font-medium text-ink transition-colors duration-150 hover:bg-fill"
        >
          <Plus size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>Buat Komunitas</span>
        </Link>

        <div className="flex items-center justify-between px-3">
          <p className="text-[12px] font-medium text-muted">Komunitas Saya</p>
          <Link
            href="/f"
            className="text-[12px] text-brand-ink hover:underline"
          >
            Jelajah
          </Link>
        </div>

        {joinedCommunities.length > 0 ? (
          <nav aria-label="Komunitas yang diikuti" className="mt-2 space-y-1">
            {joinedCommunities.map((c) => {
              const active = activeCommunity === c.slug;
              return (
                <Link
                  key={c.slug}
                  href={`/f/${c.slug}`}
                  className={`flex h-9 items-center justify-between rounded-xl px-3 text-[13px] transition-colors duration-150 ${
                    active
                      ? "bg-fill font-medium text-ink"
                      : "text-muted hover:bg-chrome hover:text-ink"
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Users size={14} strokeWidth={1.6} className="shrink-0" aria-hidden="true" />
                    <span className="truncate">f/{c.slug}</span>
                  </span>
                  <span className="font-mono text-[11px] tabular-nums">
                    {c.memberCount}
                  </span>
                </Link>
              );
            })}
          </nav>
        ) : (
          <p className="mt-2 px-3 text-[12px] leading-relaxed text-muted">
            Belum bergabung dengan komunitas mana pun.
          </p>
        )}
      </div>
    </aside>
  );
}
