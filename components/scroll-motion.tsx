"use client";

import { useEffect } from "react";

/*
 * Smooth scrolling and reveals for the whole page, driven by class names so that the sections can
 * stay server components:
 *   .reveal   rises from behind its mask        .rule   a line that draws in from the left
 *   .fade     lifts and fades in                .word   lights up as it is scrolled past
 * Loaded after the page is interactive. Without JavaScript, or with reduced motion, everything is
 * simply visible. Only what is still below the screen gets hidden, so nothing ever blinks.
 */
export function ScrollMotion() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stopped = false;
    let cleanup: (() => void) | undefined;

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger"), import("lenis")]).then(
      ([{ default: gsap }, { ScrollTrigger }, { default: Lenis }]) => {
        if (stopped) return;
        gsap.registerPlugin(ScrollTrigger);

        const lenis = new Lenis({
          duration: 1.05,
          easing: (t) => 1 - Math.pow(1 - t, 2.2),
          wheelMultiplier: 0.8,
          anchors: true,
          autoRaf: false,
        });
        lenis.on("scroll", ScrollTrigger.update);
        const tick = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        const context = gsap.context(() => {
          const below = (selector: string) =>
            gsap.utils
              .toArray<HTMLElement>(selector)
              .filter((el) => el.getBoundingClientRect().top > window.innerHeight);
          const reveal = (selector: string, from: gsap.TweenVars, to: gsap.TweenVars) => {
            const items = below(selector);
            if (!items.length) return;
            // Triggered by the parent: the items themselves are moved out of place.
            const byParent = new Map(items.map((el) => [el.parentElement!, el]));
            gsap.set(items, from);
            ScrollTrigger.batch([...byParent.keys()], {
              start: "top 92%",
              once: true,
              onEnter: (parents) =>
                gsap.to(parents.map((el) => byParent.get(el as HTMLElement)!), { ...to, clearProps: "transform,opacity" }),
            });
          };
          reveal(".reveal", { yPercent: 140 }, { yPercent: 0, duration: 0.9, stagger: 0.04, ease: "expo.out" });
          reveal(".rule", { scaleX: 0 }, { scaleX: 1, duration: 1.2, stagger: 0.06, ease: "expo.inOut" });
          reveal(".fade", { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.07, ease: "power3.out" });

          const words = gsap.utils.toArray<HTMLElement>(".word");
          if (words.length) {
            gsap.fromTo(
              words,
              { opacity: 0.15 },
              {
                opacity: 1,
                stagger: 0.1,
                ease: "none",
                scrollTrigger: { trigger: words[0].parentElement, start: "top 85%", end: "bottom 50%", scrub: true },
              },
            );
          }
        });

        // Opening a question changes the height of the page.
        let timer: ReturnType<typeof setTimeout>;
        const resize = new ResizeObserver(() => {
          clearTimeout(timer);
          timer = setTimeout(() => ScrollTrigger.refresh(), 200);
        });
        resize.observe(document.body);

        cleanup = () => {
          clearTimeout(timer);
          resize.disconnect();
          context.revert();
          gsap.ticker.remove(tick);
          gsap.ticker.lagSmoothing(500, 33);
          lenis.destroy();
        };
      },
    );
    return () => {
      stopped = true;
      cleanup?.();
    };
  }, []);
  return null;
}
