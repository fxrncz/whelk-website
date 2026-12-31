"use client";

import { Play, SkipForward } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { nowPlaying } from "@/lib/island/now-playing";
import { sound } from "@/lib/island/sound";
import { TRACKS } from "@/lib/island/tracks";
import { isLite } from "@/lib/quality";

/** Starts the music, then changes the song, and with it the colours of the page. */
export function PlayButton() {
  const { index, playing } = useSyncExternalStore(nowPlaying.subscribe, nowPlaying.get, nowPlaying.atStart);
  const Icon = playing ? SkipForward : Play;
  return (
    <Button
      onClick={() => nowPlaying.play()}
      className="glass-button h-12 cursor-pointer rounded-full bg-white/40 px-6 text-[0.95rem] font-medium text-black hover:bg-white/60"
    >
      <Icon aria-hidden className="size-4 fill-current" />
      {playing ? "Play the next song" : `Play ${TRACKS[index].title}`}
    </Button>
  );
}

/** Makes the letters of the headline dance: low notes move the first ones, high notes the last. */
export function Dance() {
  const here = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const section = here.current?.closest("section");
    const text = section?.querySelector<HTMLElement>("[data-dance]");
    if (!section || !text || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const letters = Array.from(text.querySelectorAll("i"));
    let visible = true;
    let dancing = false;
    const seen = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    // On the first page the hero stays put while the page slides over it.
    seen.observe(section.parentElement?.querySelector("#hero-span") ?? text);
    const unfollow = sound.follow(({ bands }) => {
      const dance = visible && !isLite() && bands.some(Boolean);
      if (!dance && !dancing) return;
      dancing = dance;
      letters.forEach((letter, i) => {
        const level = bands[i % bands.length] ** 1.5;
        letter.style.willChange = dance ? "transform" : "";
        letter.style.transform = dance ? `translateY(${(-0.075 * level).toFixed(4)}em) scaleY(${(1 + 0.11 * level).toFixed(4)})` : "";
      });
    });
    return () => {
      seen.disconnect();
      unfollow();
    };
  }, []);
  return <span ref={here} hidden />;
}

/** The visitor's own time, as in the menu bar. Empty until the page runs in their browser. */
export function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const update = () => {
      setNow(new Date());
      timer = setTimeout(update, 60_000 - (Date.now() % 60_000));
    };
    timer = setTimeout(update);
    return () => clearTimeout(timer);
  }, []);
  if (!now) return null;
  return (
    <time dateTime={now.toISOString()} className="tabular-nums">
      <span className="hidden lg:inline">
        {now.toLocaleDateString("en", { weekday: "short", day: "numeric", month: "short" })}{" "}
      </span>
      {now.toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" })}
    </time>
  );
}
