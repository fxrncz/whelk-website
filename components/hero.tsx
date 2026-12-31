"use client";

import { SkipForward } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { nowPlaying } from "@/lib/island/now-playing";

/** Changes the song on the island, and with it the colours of the page. */
export function NextSong() {
  return (
    <Button
      onClick={() => nowPlaying.play()}
      className="glass-button h-12 cursor-pointer rounded-full bg-white/40 px-6 text-[0.95rem] font-medium text-black hover:bg-white/60"
    >
      <SkipForward aria-hidden className="size-4 fill-current" />
      Play the next song
    </Button>
  );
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
