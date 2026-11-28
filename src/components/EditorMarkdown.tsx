import { useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync, createPortal } from "react-dom";
import { MDXRemote, type MDXRemoteSerializeResult } from "next-mdx-remote";
import { serializePreview } from "@/lib/serialize-preview";
import { mdxComponents } from "@/components/mdx";
import {
  footnotePlan,
  insertPlan,
  toggleBlockPlan,
  wrapPlan,
  type BlockSpec,
  type EditPlan,
} from "@/lib/editor-actions";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Asterisk,
  Bold,
  ChevronDown,
  Code,
  Ellipsis,
  Heading,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Heading5,
  Heading6,
  Highlighter,
  Image as ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  ListChecks,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Search,
  Sigma,
  SquareCode,
  SquareSigma,
  Strikethrough,
  Subscript,
  Superscript,
  Table as TableIcon,
  Underline,
  Undo2,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import "katex/dist/katex.min.css";

const toolbarButton =
  "flex h-7 min-w-8 shrink-0 items-center justify-center rounded-md border border-line bg-paper px-1.5 text-[13px] hover:bg-chrome";
// Baris tombol utama; discroll ke kanan bila tidak muat di layar sempit,
// scrollbar disembunyikan supaya toolbar tetap satu baris.
const toolbarRow =
  "flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
// Judul kelompok di menu "..." — huruf besar kecil seperti referensi.
const judulBagian =
  "px-2 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted";
const daftarEmoji = ["😀", "🎉", "✅", "❌", "⭐", "💡", "📌", "⚠️", "🔗", "📚", "🎓", "💬"];
const daftarWarna = [
  { label: "Merah", hex: "#d32f2f" },
  { label: "Biru", hex: "#1565c0" },
  { label: "Hijau", hex: "#2e7d32" },
  { label: "Oranye", hex: "#e65100" },
  { label: "Abu", hex: "#616161" },
];
const headingIkon = [Heading1, Heading2, Heading3, Heading4, Heading5, Heading6];
type AlatMenu = {
  label: string;
  Ikon: LucideIcon;
  // Rencana edit murni (tanpa ref) agar aman dibangun saat render;
  // `jalankan` dipanggil hanya saat baris diklik.
  plan: (t: string, f: number, s: number) => EditPlan | EditPlan[];
};

const stripDaftar = (l: string) =>
  l.replace(/^\s*(?:[-*+]|\d+\.)\s+(?:\[[ xX]\]\s+)?/, "");

const specUl: BlockSpec = {
  matches: (l) => /^[-*+]\s(?!\[[ xX]\]\s)/.test(l),
  strip: stripDaftar,
  prefix: () => "- ",
};
const specOl: BlockSpec = {
  matches: (l) => /^\d+\.\s/.test(l),
  strip: stripDaftar,
  prefix: (i) => `${i + 1}. `,
};
const specTask: BlockSpec = {
  matches: (l) => /^- \[[ xX]\]\s/.test(l),
  strip: stripDaftar,
  prefix: () => "- [ ] ",
};
const specQuote: BlockSpec = {
  matches: (l) => /^>\s?/.test(l),
  strip: (l) => l.replace(/^\s*>\s?/, ""),
  prefix: () => "> ",
};
function specHeading(level: string): BlockSpec {
  const prefix = `${level} `;
  return {
    matches: (l) => l.startsWith(prefix),
    strip: (l) => l.replace(/^#{1,6}\s+/, ""),
    prefix: () => prefix,
  };
}

/** Sisipkan blok yang butuh baris kosong di sekelilingnya. */
function blokInsert(text: string, selEnd: number, body: string) {
  const pad = text.length === 0 ? "" : "\n\n";
  const tail = selEnd === text.length ? "" : "\n";
  return pad + body + tail;
}

type PreviewState =
  | { status: "loading" }
  | { status: "ok"; result: MDXRemoteSerializeResult }
  | { status: "error"; message: string };

function ToolButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      // Cegah blur supaya seleksi textarea tidak hilang saat tombol diklik.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={toolbarButton}
    >
      {children}
    </button>
  );
}

/** Baris menu — ikon + label; penutupan menu diurus pemanggil. */
function MenuRow({
  label,
  Ikon,
  onClick,
}: {
  label: string;
  Ikon: LucideIcon;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      // Cegah blur supaya seleksi textarea tidak hilang saat baris diklik.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] hover:bg-chrome"
    >
      <Ikon size={16} strokeWidth={1.75} className="shrink-0 text-muted" aria-hidden />
      {label}
    </button>
  );
}

export default function EditorMarkdown({
  id,
  placeholder,
  value,
  onChange,
}: {
  id: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [tab, setTab] = useState<"tulis" | "pratinjau">("tulis");
  const [preview, setPreview] = useState<PreviewState>({ status: "loading" });
  const [menuAlat, setMenuAlat] = useState(false);
  const [menuHeading, setMenuHeading] = useState(false);
  const [posHeading, setPosHeading] = useState<{
    left: number;
    top: number;
    naik: boolean;
  }>({ left: 0, top: 0, naik: false });
  const [cari, setCari] = useState("");
  const taRef = useRef<HTMLTextAreaElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const kosong = !value.trim();

  // Preview di-refresh di belakang layar saat mengetik (debounce 500ms) supaya
  // tab Pratinjau langsung menampilkan hasil terbaru tanpa jeda compile.
  // setState hanya di dalam callback async — aturan react-hooks melarang
  // panggilan sinkron di badan effect.
  useEffect(() => {
    if (kosong) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      setPreview({ status: "loading" });
      serializePreview(value)
        .then((result) => {
          if (!cancelled) setPreview({ status: "ok", result });
        })
        .catch((err: unknown) => {
          if (!cancelled) {
            setPreview({
              status: "error",
              message: err instanceof Error ? err.message : String(err),
            });
          }
        });
    }, 500);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [value, kosong]);

  // Tutup menu "..." dan dropdown heading saat klik di luar atau Escape.
  useEffect(() => {
    if (!menuAlat && !menuHeading) return;
    const onDown = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      if (menuAlat && !el.closest("[data-alat-lain]")) setMenuAlat(false);
      if (menuHeading && !el.closest("[data-heading]")) setMenuHeading(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenuAlat(false);
      setMenuHeading(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuAlat, menuHeading]);

  /**
   * Jalankan rencana edit: pindah ke tab Tulis dulu bila sedang di Pratinjau
   * (flushSync agar textarea langsung terpasang), lalu terapkan lewat
   * execCommand agar riwayat undo bawaan textarea tetap hidup.
   */
  const jalankan = (fn: (t: string, f: number, s: number) => EditPlan | EditPlan[]) => {
    if (tab !== "tulis") flushSync(() => setTab("tulis"));
    const ta = taRef.current;
    if (!ta) return;
    const hasil = fn(ta.value, ta.selectionStart, ta.selectionEnd);
    for (const plan of Array.isArray(hasil) ? hasil : [hasil]) {
      ta.focus();
      ta.setSelectionRange(plan.from, plan.to);
      const ok = document.execCommand("insertText", false, plan.insert);
      if (!ok) {
        // Cadangan bila execCommand ditolak: set nilai + event input agar
        // onChange React tetap terpanggil (riwayat undo tidak terjaga).
        const set = Object.getOwnPropertyDescriptor(
          HTMLTextAreaElement.prototype,
          "value",
        )?.set;
        set?.call(
          ta,
          ta.value.slice(0, plan.from) + plan.insert + ta.value.slice(plan.to),
        );
        ta.dispatchEvent(new Event("input", { bubbles: true }));
      }
      ta.setSelectionRange(plan.selStart, plan.selEnd);
    }
  };

  const bungkus = (before: string, after: string, placeholderText: string) =>
    jalankan((t, f, s) => wrapPlan(t, f, s, before, after, placeholderText));

  const riwayat = (cmd: "undo" | "redo") => {
    if (tab !== "tulis") flushSync(() => setTab("tulis"));
    const ta = taRef.current;
    if (!ta) return;
    ta.focus();
    document.execCommand(cmd);
  };

  // Isi menu "...": baris berkelompok seperti menu "More tools" referensi.
  const menuBagian: { judul: string; items: AlatMenu[] }[] = [
    {
      judul: "Sisipan",
      items: [
        {
          label: "Tautan",
          Ikon: LinkIcon,
          plan: (t, f, s) => {
            const inner = t.slice(f, s) || "tautan";
            const url = "https://";
            const insert = `[${inner}](${url})`;
            const selStart = f + inner.length + 3;
            return { from: f, to: s, insert, selStart, selEnd: selStart + url.length };
          },
        },
        {
          label: "Gambar",
          Ikon: ImageIcon,
          plan: (t, f, s) => {
            const alt = t.slice(f, s) || "gambar";
            const url = "https://";
            const insert = `![${alt}](${url})`;
            const selStart = f + alt.length + 4;
            return { from: f, to: s, insert, selStart, selEnd: selStart + url.length };
          },
        },
        {
          label: "Tabel",
          Ikon: TableIcon,
          plan: (t, f, s) => {
            const insert = blokInsert(t, s, "| Kolom 1 | Kolom 2 |\n| --- | --- |\n|  |  |");
            const i = insert.indexOf("Kolom 1");
            return { from: f, to: s, insert, selStart: f + i, selEnd: f + i + 7 };
          },
        },
        {
          label: "Garis pemisah",
          Ikon: Minus,
          plan: (t, f, s) => insertPlan(f, s, blokInsert(t, s, "---")),
        },
        {
          label: "Catatan kaki",
          Ikon: Asterisk,
          plan: (t, f, s) => footnotePlan(t, f, s),
        },
      ],
    },
    {
      judul: "Blok",
      items: [
        {
          label: "Daftar butir",
          Ikon: List,
          plan: (t, f, s) => toggleBlockPlan(t, f, s, specUl),
        },
        {
          label: "Daftar bernomor",
          Ikon: ListOrdered,
          plan: (t, f, s) => toggleBlockPlan(t, f, s, specOl),
        },
        {
          label: "Daftar tugas",
          Ikon: ListChecks,
          plan: (t, f, s) => toggleBlockPlan(t, f, s, specTask),
        },
        {
          label: "Kutipan",
          Ikon: Quote,
          plan: (t, f, s) => toggleBlockPlan(t, f, s, specQuote),
        },
        {
          label: "Kode blok",
          Ikon: SquareCode,
          plan: (t, f, s) => {
            const insert = blokInsert(t, s, "```plaintext\nkode\n```");
            const i = insert.indexOf("kode");
            return { from: f, to: s, insert, selStart: f + i, selEnd: f + i + 4 };
          },
        },
        {
          label: "Diagram mermaid",
          Ikon: Workflow,
          plan: (t, f, s) => {
            const insert = blokInsert(
              t,
              s,
              "```mermaid\nflowchart LR\n    A[Mulai] --> B[Selesai]\n```",
            );
            const i = insert.indexOf("Mulai");
            return { from: f, to: s, insert, selStart: f + i, selEnd: f + i + 5 };
          },
        },
      ],
    },
    {
      judul: "Matematika",
      items: [
        {
          label: "Matematika inline",
          Ikon: Sigma,
          plan: (t, f, s) => wrapPlan(t, f, s, "$", "$", "rumus"),
        },
        {
          label: "Matematika blok",
          Ikon: SquareSigma,
          plan: (t, f, s) => {
            const insert = blokInsert(t, s, "$$\nrumus\n$$");
            const i = insert.indexOf("rumus");
            return { from: f, to: s, insert, selStart: f + i, selEnd: f + i + 5 };
          },
        },
      ],
    },
    {
      judul: "Format",
      items: [
        {
          label: "Sorot",
          Ikon: Highlighter,
          plan: (t, f, s) => wrapPlan(t, f, s, "<mark>", "</mark>", "teks"),
        },
        {
          label: "Pangkat",
          Ikon: Superscript,
          plan: (t, f, s) => wrapPlan(t, f, s, "<sup>", "</sup>", "2"),
        },
        {
          label: "Indeks",
          Ikon: Subscript,
          plan: (t, f, s) => wrapPlan(t, f, s, "<sub>", "</sub>", "2"),
        },
        {
          label: "Kode inline",
          Ikon: Code,
          plan: (t, f, s) => wrapPlan(t, f, s, "`", "`", "kode"),
        },
      ],
    },
    {
      judul: "Rata tulis",
      items: [
        {
          label: "Rata kiri",
          Ikon: AlignLeft,
          plan: (t, f, s) => wrapPlan(t, f, s, '<div align="left">', "</div>", "teks"),
        },
        {
          label: "Rata tengah",
          Ikon: AlignCenter,
          plan: (t, f, s) => wrapPlan(t, f, s, '<div align="center">', "</div>", "teks"),
        },
        {
          label: "Rata kanan",
          Ikon: AlignRight,
          plan: (t, f, s) => wrapPlan(t, f, s, '<div align="right">', "</div>", "teks"),
        },
      ],
    },
  ];

  const cq = cari.trim().toLowerCase();
  const cocok = (t: string) => !cq || t.toLowerCase().includes(cq);
  const emojiTampil = daftarEmoji.filter((e) => cocok(`emoji ${e}`));
  const warnaTampil = daftarWarna.filter((w) => cocok(`warna ${w.label}`));
  const menuKosong =
    !menuBagian.some((b) => b.items.some((a) => cocok(`${b.judul} ${a.label}`))) &&
    emojiTampil.length === 0 &&
    warnaTampil.length === 0;

  return (
    <div className="w-full max-w-[800px] overflow-hidden rounded-md border border-line">
      <div className="flex h-8 items-stretch bg-chrome text-[13px]">
        <button
          type="button"
          onClick={() => setTab("tulis")}
          aria-pressed={tab === "tulis"}
          className={
            tab === "tulis"
              ? "flex items-center rounded-t-md bg-paper px-5"
              : "flex items-center px-5 text-muted"
          }
        >
          Tulis
        </button>
        <button
          type="button"
          onClick={() => setTab("pratinjau")}
          aria-pressed={tab === "pratinjau"}
          className={
            tab === "pratinjau"
              ? "flex items-center rounded-t-md bg-paper px-5"
              : "flex items-center px-5 text-muted"
          }
        >
          Pratinjau
        </button>
      </div>

      <div className="border-b border-line px-2 py-1.5 text-[13px]">
        <div className="flex items-center gap-1">
          {/* Tombol utama; di layar sempit baris ini discroll ke kanan. */}
          <div className={`min-w-0 flex-1 ${toolbarRow}`}>
            <ToolButton label="Urungkan" onClick={() => riwayat("undo")}>
              <Undo2 size={16} strokeWidth={1.75} aria-hidden />
            </ToolButton>
            <ToolButton label="Ulangi" onClick={() => riwayat("redo")}>
              <Redo2 size={16} strokeWidth={1.75} aria-hidden />
            </ToolButton>

            <div data-heading ref={headingRef} className="relative">
              <ToolButton
                label="Tingkat judul"
                onClick={() => {
                  if (!menuHeading && headingRef.current) {
                    const r = headingRef.current.getBoundingClientRect();
                    // Portal ke body agar tidak terpotong baris toolbar yang
                    // overflow-x; buka ke atas bila ruang di bawah kurang.
                    const naik = window.innerHeight - r.bottom < 200;
                    setPosHeading({
                      left: r.left + window.scrollX,
                      top: (naik ? r.top - 4 : r.bottom + 4) + window.scrollY,
                      naik,
                    });
                  }
                  setMenuHeading((v) => !v);
                }}
              >
                <span className="flex items-center gap-0.5">
                  <Heading size={16} strokeWidth={1.75} aria-hidden />
                  <ChevronDown size={10} strokeWidth={1.75} aria-hidden />
                </span>
              </ToolButton>
            </div>
            {menuHeading &&
              createPortal(
                <div
                  data-heading
                  style={{
                    left: posHeading.left,
                    top: posHeading.top,
                    transform: posHeading.naik ? "translateY(-100%)" : undefined,
                  }}
                  className="absolute z-50 w-[150px] max-w-[calc(100vw-24px)] rounded-md border border-line bg-paper p-1 shadow-lg"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <MenuRow
                      key={n}
                      label={`Heading ${n}`}
                      Ikon={headingIkon[n - 1]}
                      onClick={() => {
                        jalankan((t, f, s) =>
                          toggleBlockPlan(t, f, s, specHeading("#".repeat(n))),
                        );
                        setMenuHeading(false);
                      }}
                    />
                  ))}
                </div>,
                document.body,
              )}

            <ToolButton label="Tebal" onClick={() => bungkus("**", "**", "teks")}>
              <Bold size={16} strokeWidth={1.75} aria-hidden />
            </ToolButton>
            <ToolButton label="Miring" onClick={() => bungkus("*", "*", "teks")}>
              <Italic size={16} strokeWidth={1.75} aria-hidden />
            </ToolButton>
            <ToolButton label="Bawah" onClick={() => bungkus("<u>", "</u>", "teks")}>
              <Underline size={16} strokeWidth={1.75} aria-hidden />
            </ToolButton>
            <ToolButton label="Coret" onClick={() => bungkus("~~", "~~", "teks")}>
              <Strikethrough size={16} strokeWidth={1.75} aria-hidden />
            </ToolButton>
          </div>

          <div data-alat-lain className="relative shrink-0">
            <ToolButton label="Alat lainnya" onClick={() => setMenuAlat((v) => !v)}>
              <Ellipsis size={16} strokeWidth={1.75} aria-hidden />
            </ToolButton>
            {menuAlat && (
              <div className="absolute right-0 top-full z-20 mt-1 flex max-h-[240px] w-[256px] max-w-[calc(100vw-48px)] flex-col overflow-y-auto rounded-md border border-line bg-paper p-1 shadow-lg">
                <div className="sticky top-0 z-10 bg-paper pb-1">
                  <Search
                    size={14}
                    strokeWidth={1.75}
                    className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-muted"
                    aria-hidden
                  />
                  <input
                    type="text"
                    value={cari}
                    onChange={(e) => setCari(e.target.value)}
                    placeholder="Cari alat..."
                    aria-label="Cari alat"
                    className="h-7 w-full rounded-md border border-line bg-paper pl-7 pr-2 text-[13px] placeholder:text-muted focus:outline-none"
                  />
                </div>
                {menuBagian.map(({ judul, items }) => {
                  const vis = items.filter((a) => cocok(`${judul} ${a.label}`));
                  if (vis.length === 0) return null;
                  return (
                    <div key={judul} className="mt-1">
                      <div className={judulBagian}>{judul}</div>
                      {vis.map((a) => (
                        <MenuRow
                          key={a.label}
                          label={a.label}
                          Ikon={a.Ikon}
                          onClick={() => {
                            jalankan(a.plan);
                            setMenuAlat(false);
                          }}
                        />
                      ))}
                    </div>
                  );
                })}

                {emojiTampil.length > 0 && (
                  <div className="mt-1">
                    <div className={judulBagian}>Emoji</div>
                    <div className="flex flex-wrap gap-1 px-2">
                      {emojiTampil.map((e) => (
                        <ToolButton
                          key={e}
                          label={`Emoji ${e}`}
                          onClick={() => jalankan((t, f, s) => insertPlan(f, s, e))}
                        >
                          {e}
                        </ToolButton>
                      ))}
                    </div>
                  </div>
                )}

                {warnaTampil.length > 0 && (
                  <div className="mt-1">
                    <div className={judulBagian}>Warna</div>
                    <div className="flex flex-wrap gap-1 px-2">
                      {warnaTampil.map((w) => (
                        <button
                          key={w.hex}
                          type="button"
                          title={`Warna ${w.label}`}
                          aria-label={`Warna ${w.label}`}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => bungkus(`<font color="${w.hex}">`, "</font>", "teks")}
                          className="h-7 w-7 rounded-md border border-line"
                          style={{ backgroundColor: w.hex }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {menuKosong && (
                  <div className="px-2 py-3 text-[13px] text-muted">
                    Tidak ada alat yang cocok
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {tab === "tulis" ? (
        <textarea
          id={id}
          ref={taRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="block h-[214px] w-full resize-none px-3 py-3 text-[13px] leading-5 placeholder:text-muted focus:outline-none"
        />
      ) : (
        <div className="h-[214px] overflow-y-auto px-3 py-3">
          {kosong ? (
            <p className="text-[13px] leading-5 text-muted">
              Belum ada isi untuk dipratinjau.
            </p>
          ) : preview.status === "loading" ? (
            <p className="text-[13px] leading-5 text-muted">Memuat pratinjau…</p>
          ) : preview.status === "error" ? (
            <p className="text-[13px] leading-5 text-muted">
              Pratinjau gagal dimuat: {preview.message}
            </p>
          ) : preview.status === "ok" ? (
            <div className="text-[15px] leading-[26px] break-words">
              <MDXRemote {...preview.result} components={mdxComponents} />
            </div>
          ) : null}
        </div>
      )}

      <div className="flex h-8 items-center bg-chrome px-3 text-[13px] text-muted">
        Markdown didukung
      </div>
    </div>
  );
}
