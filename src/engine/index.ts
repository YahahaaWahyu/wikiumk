import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { initScroll, resetScroll, startScroll, stopScroll } from "./scroll";
import { initReveals } from "./reveal";
import { initMagnetic } from "./interactions";
import { playEnter, playLeave } from "./transition";
import { prefersReducedMotion } from "./env";

export { onScroll, scrollState, scrollToTarget, stopScroll, startScroll } from "./scroll";
export { setTransition } from "./transition";
export { ease, isTouch, isMobile, prefersReducedMotion } from "./env";

// Animasi elemen mulai sedikit sebelum layar penutup habis supaya terasa menyambung.
export const INTRO_LEAD = 0.25;
// Tirai masuk 0.6 detik ditambah jarak antar panel 0.075 detik, lihat setup.ts.
const COVER_ENTER_TOTAL = 0.675;

export type PageFn = (page: { intro: gsap.core.Timeline; path: string }) => void | (() => void);
const pageFns = new Set<PageFn>();
const cleanups: (() => void)[] = [];
let ctx: gsap.Context | null = null;
let intro: gsap.core.Timeline | null = null;
let ready = false;
let booted = false;

export function onPage(fn: PageFn) {
  pageFns.add(fn);
  if (ready) runPageFn(fn);
  return () => {
    pageFns.delete(fn);
  };
}

function runPageFn(fn: PageFn) {
  ctx?.add(() => {
    const c = fn({ intro: intro!, path: location.pathname });
    if (typeof c === "function") cleanups.push(c);
  });
}

export function syncFlags() {
  const h = document.documentElement.classList;
  h.add("js", "is-booted", "is-loaded");
  h.toggle("motion", !prefersReducedMotion());
}

function initPage() {
  syncFlags();
  ctx = gsap.context((self) => {
    intro = initReveals(document, (fn) => cleanups.push(fn), self);
    initMagnetic(document);
  });
  ready = true;
  pageFns.forEach(runPageFn);
  requestAnimationFrame(() => ScrollTrigger.refresh());
}

export async function boot(setup?: () => void | Promise<void>) {
  if (booted) return;
  booted = true;
  syncFlags();
  initScroll();
  const gate = setup?.();
  initPage();
  if (gate) await gate;
  intro?.play();
}

export async function leave() {
  stopScroll();
  await playLeave();
}

export function cleanup() {
  if (!ready) return;
  ready = false;
  cleanups.splice(0).forEach((c) => c());
  ctx?.revert();
  ctx = null;
}

export async function enter({ transition = true, scrollTop = true } = {}) {
  if (!booted) return;
  cleanup();
  if (scrollTop) resetScroll();
  initPage();
  if (transition) {
    const lead = window.setTimeout(
      () => intro?.play(),
      (COVER_ENTER_TOTAL - INTRO_LEAD) * 1000,
    );
    await playEnter();
    window.clearTimeout(lead);
    intro?.play();
  } else {
    intro?.play();
  }
  startScroll();
}
