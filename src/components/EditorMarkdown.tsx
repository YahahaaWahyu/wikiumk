import { useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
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
import "katex/dist/katex.min.css";

const toolbarButton =
  "flex h-7 min-w-8 shrink-0 items-center justify-center rounded-md border border-line bg-paper px-2 text-[13px]";
const toolbarSelect =
  "h-7 shrink-0 rounded-md border border-line bg-paper px-1.5 text-[13px]";
// Baris tombol utama; discroll ke kanan bila tidak muat di layar sempit,
// scrollbar disembunyikan supaya toolbar tetap satu baris.
const toolbarRow =
  "flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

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
  const taRef = useRef<HTMLTextAreaElement>(null);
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

  // Tutup menu "..." saat klik di luar atau menekan Escape.
  useEffect(() => {
    if (!menuAlat) return;
    const onDown = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest("[data-alat-lain]")) setMenuAlat(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuAlat(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuAlat]);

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
              ↶
            </ToolButton>
            <ToolButton label="Ulangi" onClick={() => riwayat("redo")}>
              ↷
            </ToolButton>

            <select
              aria-label="Tingkat judul"
              title="Tingkat judul"
              className={toolbarSelect}
              onChange={(e) => {
                const level = e.target.value;
                e.target.value = "";
                if (level) {
                  jalankan((t, f, s) => toggleBlockPlan(t, f, s, specHeading(level)));
                }
              }}
            >
              <option value="">H</option>
              <option value="#">H1</option>
              <option value="##">H2</option>
              <option value="###">H3</option>
              <option value="####">H4</option>
              <option value="#####">H5</option>
              <option value="######">H6</option>
            </select>

            <ToolButton label="Tebal" onClick={() => bungkus("**", "**", "teks")}>
              B
            </ToolButton>
            <ToolButton label="Miring" onClick={() => bungkus("*", "*", "teks")}>
              I
            </ToolButton>
            <ToolButton label="Bawah" onClick={() => bungkus("<u>", "</u>", "teks")}>
              <span className="underline">U</span>
            </ToolButton>
            <ToolButton label="Coret" onClick={() => bungkus("~~", "~~", "teks")}>
              <span className="line-through">S</span>
            </ToolButton>
          </div>

          <div data-alat-lain className="relative shrink-0">
            <ToolButton label="Alat lainnya" onClick={() => setMenuAlat((v) => !v)}>
              ⋯
            </ToolButton>
            {menuAlat && (
              <div
                onClick={(e) => {
                  // Tutup hanya saat tombol item diklik; select biar tetap terbuka
                  // supaya beberapa pilihan bisa dilakukan berturut-turut.
                  if ((e.target as HTMLElement).closest("button")) setMenuAlat(false);
                }}
                className="absolute right-0 top-full z-20 mt-1 flex w-[302px] max-w-[calc(100vw-48px)] flex-wrap gap-1 rounded-md border border-line bg-paper p-2 shadow-lg"
              >
                <ToolButton
                  label="Tautan"
                  onClick={() =>
                    jalankan((t, f, s) => {
                      const inner = t.slice(f, s) || "tautan";
                      const url = "https://";
                      const insert = `[${inner}](${url})`;
                      const selStart = f + inner.length + 3;
                      return { from: f, to: s, insert, selStart, selEnd: selStart + url.length };
                    })
                  }
                >
                  Tautan
                </ToolButton>
                <ToolButton
                  label="Gambar"
                  onClick={() =>
                    jalankan((t, f, s) => {
                      const alt = t.slice(f, s) || "gambar";
                      const url = "https://";
                      const insert = `![${alt}](${url})`;
                      const selStart = f + alt.length + 4;
                      return { from: f, to: s, insert, selStart, selEnd: selStart + url.length };
                    })
                  }
                >
                  Gambar
                </ToolButton>
                <ToolButton label="Sorot" onClick={() => bungkus("<mark>", "</mark>", "teks")}>
                  ==
                </ToolButton>
                <ToolButton label="Pangkat" onClick={() => bungkus("<sup>", "</sup>", "2")}>
                  x²
                </ToolButton>
                <ToolButton label="Indeks" onClick={() => bungkus("<sub>", "</sub>", "2")}>
                  x₂
                </ToolButton>
                <ToolButton label="Kode inline" onClick={() => bungkus("`", "`", "kode")}>
                  &lt;&gt;
                </ToolButton>
                <ToolButton
                  label="Kode blok"
                  onClick={() =>
                    jalankan((t, f, s) => {
                      const insert = blokInsert(t, s, "```plaintext\nkode\n```");
                      const i = insert.indexOf("kode");
                      return { from: f, to: s, insert, selStart: f + i, selEnd: f + i + 4 };
                    })
                  }
                >
                  {"```"}
                </ToolButton>
                <ToolButton
                  label="Daftar butir"
                  onClick={() => jalankan((t, f, s) => toggleBlockPlan(t, f, s, specUl))}
                >
                  •
                </ToolButton>
                <ToolButton
                  label="Daftar bernomor"
                  onClick={() => jalankan((t, f, s) => toggleBlockPlan(t, f, s, specOl))}
                >
                  1.
                </ToolButton>
                <ToolButton
                  label="Daftar tugas"
                  onClick={() => jalankan((t, f, s) => toggleBlockPlan(t, f, s, specTask))}
                >
                  ✓
                </ToolButton>
                <ToolButton
                  label="Kutipan"
                  onClick={() => jalankan((t, f, s) => toggleBlockPlan(t, f, s, specQuote))}
                >
                  &quot;
                </ToolButton>
                <ToolButton
                  label="Tabel"
                  onClick={() =>
                    jalankan((t, f, s) => {
                      const insert = blokInsert(
                        t,
                        s,
                        "| Kolom 1 | Kolom 2 |\n| --- | --- |\n|  |  |",
                      );
                      const i = insert.indexOf("Kolom 1");
                      return { from: f, to: s, insert, selStart: f + i, selEnd: f + i + 7 };
                    })
                  }
                >
                  Tabel
                </ToolButton>
                <ToolButton
                  label="Garis pemisah"
                  onClick={() =>
                    jalankan((t, f, s) =>
                      insertPlan(f, s, blokInsert(t, s, "---")),
                    )
                  }
                >
                  —
                </ToolButton>
                <ToolButton label="Matematika inline" onClick={() => bungkus("$", "$", "rumus")}>
                  $
                </ToolButton>
                <ToolButton
                  label="Matematika blok"
                  onClick={() =>
                    jalankan((t, f, s) => {
                      const insert = blokInsert(t, s, "$$\nrumus\n$$");
                      const i = insert.indexOf("rumus");
                      return { from: f, to: s, insert, selStart: f + i, selEnd: f + i + 5 };
                    })
                  }
                >
                  $$
                </ToolButton>
                <ToolButton
                  label="Diagram mermaid"
                  onClick={() =>
                    jalankan((t, f, s) => {
                      const insert = blokInsert(
                        t,
                        s,
                        "```mermaid\nflowchart LR\n    A[Mulai] --> B[Selesai]\n```",
                      );
                      const i = insert.indexOf("Mulai");
                      return { from: f, to: s, insert, selStart: f + i, selEnd: f + i + 5 };
                    })
                  }
                >
                  ◇
                </ToolButton>
                <ToolButton
                  label="Catatan kaki"
                  onClick={() => jalankan((t, f, s) => footnotePlan(t, f, s))}
                >
                  ※
                </ToolButton>

                <select
                  aria-label="Emoji"
                  title="Emoji"
                  className={toolbarSelect}
                  onChange={(e) => {
                    const emoji = e.target.value;
                    e.target.value = "";
                    if (emoji) jalankan((t, f, s) => insertPlan(f, s, emoji));
                  }}
                >
                  <option value="">Emoji</option>
                  <option value="😀">😀</option>
                  <option value="🎉">🎉</option>
                  <option value="✅">✅</option>
                  <option value="❌">❌</option>
                  <option value="⭐">⭐</option>
                  <option value="💡">💡</option>
                  <option value="📌">📌</option>
                  <option value="⚠️">⚠️</option>
                  <option value="🔗">🔗</option>
                  <option value="📚">📚</option>
                  <option value="🎓">🎓</option>
                  <option value="💬">💬</option>
                </select>
                <select
                  aria-label="Warna teks"
                  title="Warna teks"
                  className={toolbarSelect}
                  onChange={(e) => {
                    const color = e.target.value;
                    e.target.value = "";
                    if (color) bungkus(`<font color="${color}">`, "</font>", "teks");
                  }}
                >
                  <option value="">Warna</option>
                  <option value="#d32f2f">Merah</option>
                  <option value="#1565c0">Biru</option>
                  <option value="#2e7d32">Hijau</option>
                  <option value="#e65100">Oranye</option>
                  <option value="#616161">Abu</option>
                </select>
                <select
                  aria-label="Rata teks"
                  title="Rata teks"
                  className={toolbarSelect}
                  onChange={(e) => {
                    const align = e.target.value;
                    e.target.value = "";
                    if (align) bungkus(`<div align="${align}">`, "</div>", "teks");
                  }}
                >
                  <option value="">Rata</option>
                  <option value="center">Tengah</option>
                  <option value="right">Kanan</option>
                </select>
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
