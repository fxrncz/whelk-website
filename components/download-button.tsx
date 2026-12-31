"use client";

import { ArrowDownToLine } from "lucide-react";
import { useRef, useState } from "react";
import icon from "@/app/icon.svg";
import { islandRequest } from "@/lib/island/request";

const FLIGHT_MS = 750;

/** Starts the download, and throws the app up into the notch, which swallows it. */
export function DownloadButton({ href, system, note }: { href: string; system: string; note: string }) {
  const button = useRef<HTMLAnchorElement>(null);
  const [taken, setTaken] = useState(false);

  const fly = () => {
    setTaken(true);
    if (!button.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { left, top, width, height } = button.current.getBoundingClientRect();
    const app = new Image(64, 64);
    app.src = icon.src;
    app.alt = "";
    app.style.cssText = `position:fixed;left:${left + width / 2 - 32}px;top:${top + height / 2 - 32}px;z-index:60;pointer-events:none`;
    document.body.append(app);
    // To where the notch is, which is always in the middle of the top.
    const x = document.documentElement.clientWidth / 2 - left - width / 2;
    const y = 17 - top - height / 2;
    const flight = app.animate(
      [
        { transform: "scale(0.3)", opacity: 0, easing: "cubic-bezier(0.2, 1.3, 0.4, 1)" },
        { offset: 0.35, transform: "translateY(-3.5rem) scale(1.1) rotate(-6deg)", opacity: 1, easing: "cubic-bezier(0.7, 0, 0.6, 1)" },
        { transform: `translate(${x}px, ${y}px) scale(0.28) rotate(8deg)`, opacity: 1 },
      ],
      FLIGHT_MS,
    );
    flight.onfinish = () => islandRequest.feed();
    void flight.finished.catch(() => {}).then(() => app.remove());
  };

  return (
    <>
      <a
        ref={button}
        href={href}
        download
        onClick={fly}
        className="inline-flex h-15 items-center gap-2.5 rounded-full bg-black px-8 text-lg font-medium tracking-[-0.015em] text-white shadow-[0_12px_32px_rgb(0_0_0/0.28)] transition-transform duration-500 ease-out-expo hover:scale-[1.04] active:scale-95"
      >
        <ArrowDownToLine aria-hidden className="size-5" />
        Download for {system}
      </a>
      <p aria-live="polite" className="note max-w-md text-balance">
        {taken ? (
          <>It goes to your Downloads folder. <a href="#steps" className="font-semibold underline underline-offset-3">See what to do next</a></>
        ) : (
          note
        )}
      </p>
    </>
  );
}
