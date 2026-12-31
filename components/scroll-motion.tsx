"use client";

import { useEffect } from "react";
import { isLite, looksSlow, setLite, watchScrolling } from "@/lib/quality";

/*
 * Everything that happens while scrolling, driven by class names so that the sections can stay
 * server components. Observers only set attributes; the movement is CSS, off the main thread.
 *   .reveal   rises from behind its mask        .rule    a line that draws in from the left
 *   .fade     lifts and fades in                .lyric   lights up in the middle of the screen
 *   .scene    gets `data-on` while it can be seen, and only moves then
 * Without JavaScript everything is simply visible. Only what is still below the screen gets
 * hidden, so nothing ever blinks.
 */
const STAGGER_MS: Record<string, number> = { reveal: 40, rule: 60, fade: 70 };

export function ScrollMotion() {
  useEffect(() => {
    if (looksSlow()) setLite();
    const root = document.documentElement;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const all = (selector: string) => Array.from(document.querySelectorAll<HTMLElement>(selector));
    const observers: IntersectionObserver[] = [];
    const observe = (
      items: Element[],
      options: IntersectionObserverInit,
      run: (entries: IntersectionObserverEntry[], observer: IntersectionObserver) => void,
    ) => {
      const observer = new IntersectionObserver(run, options);
      items.forEach((item) => observer.observe(item));
      observers.push(observer);
    };

    // ── Once, on the way down
    if (!still) {
      const waiting = new Map<Element, HTMLElement>();
      for (const item of all(".reveal, .rule, .fade")) {
        if (item.getBoundingClientRect().top <= innerHeight) continue;
        item.dataset.wait = "";
        // The parent is watched: the item itself is moved out of place.
        waiting.set(item.parentElement!, item);
      }
      observe([...waiting.keys()], { rootMargin: "0px 0px -8% 0px" }, (entries, observer) => {
        const nth: Record<string, number> = {};
        for (const { target, isIntersecting, boundingClientRect } of entries) {
          // Also what was jumped over.
          if (!isIntersecting && boundingClientRect.top > 0) continue;
          const item = waiting.get(target)!;
          const kind = Object.keys(STAGGER_MS).find((name) => item.classList.contains(name))!;
          nth[kind] = (nth[kind] ?? -1) + 1;
          item.style.transitionDelay = `${nth[kind] * STAGGER_MS[kind]}ms`;
          delete item.dataset.wait;
          observer.unobserve(target);
        }
      });
    }

    // ── The line that is being sung
    let sung: HTMLElement | null = null;
    root.dataset.live = "";
    observe(all(".lyric"), { rootMargin: "-50% 0px -50% 0px" }, (entries) => {
      const next = entries.find((e) => e.isIntersecting)?.target as HTMLElement | undefined;
      if (!next || next === sung) return;
      if (sung) delete sung.dataset.on;
      next.dataset.on = "";
      sung = next;
    });

    // ── Scenes
    observe(all(".scene"), { threshold: [0, 0.4] }, (entries) => {
      for (const { target, intersectionRatio, isIntersecting } of entries) {
        if (intersectionRatio >= 0.4) (target as HTMLElement).dataset.on = "";
        else if (!isIntersecting) delete (target as HTMLElement).dataset.on;
      }
    });

    // The hero stays put while the page slides over it, so the browser thinks it can be seen.
    const onFocus = (e: FocusEvent) => {
      const target = e.target as Element;
      const hero = target.closest(".hero");
      if (scrollY > 40 && hero && target.matches(":focus-visible") && getComputedStyle(hero).position === "sticky") scrollTo({ top: 0 });
    };
    document.addEventListener("focusin", onFocus);

    // Only for a mouse wheel; touch and slow devices scroll by themselves, which is always smoother.
    let stopped = false;
    let lenis: { destroy(): void } | undefined;
    if (!still && !isLite() && matchMedia("(hover: hover) and (pointer: fine)").matches) {
      void import("lenis").then(({ default: Lenis }) => {
        if (stopped || isLite()) return;
        lenis = new Lenis({
          duration: 1.05,
          easing: (t) => 1 - Math.pow(1 - t, 2.2),
          wheelMultiplier: 0.8,
          anchors: true,
          autoRaf: true,
        });
      });
    }

    const onLite = () => lenis?.destroy();
    addEventListener("lite", onLite);
    const stopWatching = isLite() ? undefined : watchScrolling();

    return () => {
      stopped = true;
      stopWatching?.();
      removeEventListener("lite", onLite);
      lenis?.destroy();
      document.removeEventListener("focusin", onFocus);
      observers.forEach((observer) => observer.disconnect());
      all("[data-wait]").forEach((item) => delete item.dataset.wait);
    };
  }, []);
  return null;
}
