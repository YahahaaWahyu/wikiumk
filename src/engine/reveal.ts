import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ease, prefersReducedMotion } from "./env";

gsap.registerPlugin(ScrollTrigger, SplitText);

const durations = { lines: 0.95, words: 0.85, chars: 0.7 } as const;
const staggers = { lines: 0.06, words: 0.025, chars: 0.015 } as const;

function splitTween(el: HTMLElement, isIntro: boolean, paused: boolean) {
  const type = (el.dataset.split || "lines") as keyof typeof durations;
  const delay = parseFloat(el.dataset.delay || "0");
  const s = { tween: undefined as gsap.core.Tween | undefined, done: false, requested: !paused };

  SplitText.create(el, {
    type: type === "lines" ? "lines" : `lines,${type}`,
    mask: "lines",
    autoSplit: true,
    linesClass: "split-line",
    onSplit(self) {
      gsap.set(el, { visibility: "visible" });
      if (s.done) return;
      const targets = type === "lines" ? self.lines : type === "words" ? self.words : self.chars;
      s.tween = gsap.from(targets, {
        yPercent: 105,
        duration: durations[type],
        stagger: staggers[type],
        ease: ease.out,
        delay,
        paused: paused && !s.requested,
        onComplete: () => {
          s.done = true;
        },
        scrollTrigger: isIntro ? undefined : { trigger: el, start: "top 90%", once: true },
      });
      return s.tween;
    },
  });

  return () => {
    s.requested = true;
    s.tween?.play();
  };
}

function blockTween(el: HTMLElement, isIntro: boolean, paused: boolean) {
  const kind = el.dataset.reveal || "up";
  const delay = parseFloat(el.dataset.delay || "0");
  const from: gsap.TweenVars =
    kind === "fade"
      ? { autoAlpha: 0 }
      : kind === "clip"
        ? { clipPath: "inset(100% 0% 0% 0%)", autoAlpha: 1 }
        : kind === "scale"
          ? { scale: 1.06, clipPath: "inset(8% 8% 8% 8%)", autoAlpha: 1 }
          : { y: 24, autoAlpha: 0 };

  const to: gsap.TweenVars =
    kind === "clip" || kind === "scale"
      ? { clipPath: "inset(0% 0% 0% 0%)", scale: 1 }
      : {};

  gsap.set(el, { visibility: "visible" });
  return gsap.fromTo(el, from, {
    ...to,
    y: 0,
    autoAlpha: 1,
    duration: kind === "fade" ? 0.55 : 0.75,
    ease: ease.out,
    delay,
    paused,
    ...(kind === "fade" ? {} : { clearProps: "transform" }),
    ...(isIntro ? {} : { scrollTrigger: { trigger: el, start: "top 92%", once: true } }),
  });
}

export function initReveals(
  root: ParentNode = document,
  onCleanup?: (fn: () => void) => void,
  context?: gsap.Context,
) {
  const intro = gsap.timeline({ paused: true });
  if (prefersReducedMotion()) return intro;

  const seen = new WeakSet<Element>();
  let introPlayed = false;
  intro.add(() => {
    introPlayed = true;
  }, 0);

  const scan = (scope: ParentNode) => {
    const collect = (selector: string): HTMLElement[] => {
      const items: HTMLElement[] = [];
      if (scope instanceof HTMLElement && scope.matches(selector)) items.push(scope);
      scope.querySelectorAll<HTMLElement>(selector).forEach((el) => items.push(el));
      return items.filter((el) => {
        if (seen.has(el)) return false;
        seen.add(el);
        return true;
      });
    };

    collect("[data-split]").forEach((el) => {
      const isIntro = el.hasAttribute("data-intro");
      const play = splitTween(el, isIntro, isIntro && !introPlayed);
      if (isIntro && !introPlayed) intro.add(play, 0);
    });

    collect("[data-reveal]").forEach((el) => {
      const isIntro = el.hasAttribute("data-intro");
      const t = blockTween(el, isIntro, isIntro && !introPlayed);
      if (isIntro && !introPlayed) intro.add(() => t.play(), 0);
    });

    collect("[data-parallax]").forEach((el) => {
      const amount = parseFloat(el.dataset.parallax || "0.08");
      gsap.fromTo(
        el,
        { yPercent: -amount * 100 },
        {
          yPercent: amount * 100,
          ease: "none",
          scrollTrigger: {
            trigger: el.parentElement || el,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    });
  };

  scan(root);

  // Rute dengan streaming Suspense dapat menyisipkan elemen baru setelah
  // enter() berjalan, jadi pantau node yang terlambat masuk agar tidak macet tersembunyi.
  if (typeof MutationObserver !== "undefined") {
    const target = root instanceof Document ? root.body : root;
    if (target) {
      const observer = new MutationObserver((records) => {
        const added = records
          .flatMap((r) => Array.from(r.addedNodes))
          .filter((n): n is HTMLElement => n instanceof HTMLElement);
        if (!added.length) return;
        const run = () => added.forEach((node) => scan(node));
        if (context) context.add(run);
        else run();
        requestAnimationFrame(() => ScrollTrigger.refresh());
      });
      observer.observe(target, { childList: true, subtree: true });
      onCleanup?.(() => observer.disconnect());
    }
  }

  return intro;
}
