"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { prefersReducedMotion } from "@/engine";

export default function ErrorIllustration({ code = "404" }: { code?: string }) {
  const rootRef = useRef<SVGSVGElement>(null);
  const isServerError = code === "500";

  useEffect(() => {
    const svg = rootRef.current;
    if (!svg || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.to("[data-err-float]", {
        y: -8,
        duration: 2.2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 0.25,
      });

      gsap.to("[data-err-spin]", {
        rotation: 360,
        transformOrigin: "center center",
        duration: 9,
        repeat: -1,
        ease: "none",
      });

      gsap.to("[data-err-spin-rev]", {
        rotation: -360,
        transformOrigin: "center center",
        duration: 12,
        repeat: -1,
        ease: "none",
      });

      gsap.to("[data-err-sway]", {
        rotation: 12,
        transformOrigin: "top center",
        duration: 1.8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      gsap.to("[data-err-blink]", {
        scaleY: 0.12,
        transformOrigin: "center center",
        duration: 0.14,
        repeat: -1,
        repeatDelay: 3.4,
        yoyo: true,
        ease: "power1.inOut",
      });
    }, svg);

    return () => ctx.revert();
  }, [code]);

  if (isServerError) {
    return (
      <svg
        ref={rootRef}
        viewBox="0 0 420 260"
        fill="none"
        aria-hidden="true"
        className="mx-auto h-auto w-full max-w-[420px]"
      >
        <ellipse cx="210" cy="232" rx="132" ry="12" fill="var(--fill)" />
        <text
          x="210"
          y="152"
          textAnchor="middle"
          fontSize="138"
          fontWeight="600"
          letterSpacing="-6"
          fill="var(--ink)"
          opacity="0.1"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          500
        </text>

        {/* Roda gigi berputar */}
        <g data-err-spin transform="translate(88 86)">
          <circle r="18" stroke="var(--brand-ink)" strokeWidth="4" strokeDasharray="7 5" />
          <circle r="7" fill="var(--surface)" stroke="var(--brand-ink)" strokeWidth="2.5" />
        </g>
        <g data-err-spin-rev transform="translate(332 94)">
          <circle r="14" stroke="var(--warm)" strokeWidth="3.5" strokeDasharray="6 4" />
          <circle r="5" fill="var(--surface)" stroke="var(--warm)" strokeWidth="2" />
        </g>

        {/* Robot kecil */}
        <g data-err-float>
          <line x1="210" y1="68" x2="210" y2="90" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" />
          <circle cx="210" cy="62" r="7" fill="var(--warm)" />
          <rect x="166" y="90" width="88" height="62" rx="16" fill="var(--surface)" stroke="var(--ink)" strokeWidth="3" />
          <g data-err-blink>
            <circle cx="192" cy="118" r="6" fill="var(--brand-ink)" />
            <circle cx="228" cy="118" r="6" fill="var(--brand-ink)" />
          </g>
          <path d="M196 136Q210 128 224 136" stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="176" y="158" width="68" height="52" rx="14" fill="var(--warm)" stroke="var(--ink)" strokeWidth="3" />
          <rect x="192" y="172" width="36" height="18" rx="6" fill="var(--surface)" stroke="var(--ink)" strokeWidth="2" />
          <line x1="176" y1="176" x2="144" y2="196" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" />
          <line x1="244" y1="176" x2="276" y2="164" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" />
          <circle cx="141" cy="199" r="6" fill="var(--surface)" stroke="var(--ink)" strokeWidth="2.5" />
          <circle cx="280" cy="162" r="6" fill="var(--surface)" stroke="var(--ink)" strokeWidth="2.5" />
          <rect x="184" y="210" width="16" height="20" rx="5" fill="var(--ink)" />
          <rect x="220" y="210" width="16" height="20" rx="5" fill="var(--ink)" />
        </g>

        <line x1="60" y1="230" x2="360" y2="230" stroke="var(--line-strong)" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg
      ref={rootRef}
      viewBox="0 0 420 260"
      fill="none"
      aria-hidden="true"
      className="mx-auto h-auto w-full max-w-[420px]"
    >
      {/* Latar organik lembut adaptif tema */}
      <ellipse cx="210" cy="134" rx="142" ry="96" fill="var(--brand)" opacity="0.08" />
      <line x1="56" y1="228" x2="364" y2="228" stroke="var(--line-strong)" strokeWidth="2" strokeLinecap="round" />

      {/* Angka 4 kiri dan kanan */}
      <text
        x="96"
        y="176"
        textAnchor="middle"
        fontSize="144"
        fontWeight="600"
        fill="var(--ink)"
        style={{ fontFamily: "var(--font-serif)" }}
      >
        4
      </text>
      <text
        x="324"
        y="176"
        textAnchor="middle"
        fontSize="144"
        fontWeight="600"
        fill="var(--ink)"
        style={{ fontFamily: "var(--font-serif)" }}
      >
        4
      </text>

      {/* Partikel lembut melayang */}
      <g data-err-float>
        <circle cx="152" cy="54" r="5" fill="var(--brand-ink)" opacity="0.7" />
        <circle cx="272" cy="48" r="4" fill="var(--warm)" opacity="0.85" />
      </g>
      <g data-err-spin transform="translate(348 72)">
        <circle r="11" stroke="var(--line-strong)" strokeWidth="2.5" strokeDasharray="4 4" />
      </g>

      {/* Portal angka 0 berisi maskot kucing kampus */}
      <g data-err-float>
        <circle cx="210" cy="130" r="52" fill="var(--surface)" stroke="var(--ink)" strokeWidth="6" />
        {/* Ekor bergoyang */}
        <path
          data-err-sway
          d="M238 158C260 166 268 188 256 206"
          stroke="var(--brand-ink)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* Telinga kucing */}
        <path d="M180 106L186 78L204 96Z" fill="var(--surface)" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" />
        <path d="M240 106L234 78L216 96Z" fill="var(--surface)" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" />
        <path d="M185 100L188 86L197 96Z" fill="var(--brand)" opacity="0.4" />
        <path d="M235 100L232 86L223 96Z" fill="var(--brand)" opacity="0.4" />
        {/* Kepala dan badan */}
        <ellipse cx="210" cy="122" rx="31" ry="26" fill="var(--surface)" stroke="var(--ink)" strokeWidth="3" />
        <g data-err-blink>
          <circle cx="198" cy="120" r="3.8" fill="var(--ink)" />
          <circle cx="222" cy="120" r="3.8" fill="var(--ink)" />
        </g>
        <path d="M206 128L214 128L210 132Z" fill="var(--warm)" />
        <path d="M202 135Q210 140 218 135" stroke="var(--ink)" strokeWidth="2" strokeLinecap="round" />
        {/* Tangan bertumpu di bibir angka 0 */}
        <ellipse cx="188" cy="174" rx="9" ry="7" fill="var(--surface)" stroke="var(--ink)" strokeWidth="3" />
        <ellipse cx="232" cy="174" rx="9" ry="7" fill="var(--surface)" stroke="var(--ink)" strokeWidth="3" />
      </g>

      {/* Benang atau pita aksen bawah */}
      <circle cx="144" cy="216" r="12" fill="var(--chrome)" stroke="var(--line-strong)" strokeWidth="2" />
      <path d="M156 220C186 228 214 218 264 226" stroke="var(--brand-ink)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
