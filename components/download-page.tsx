import Image from "next/image";
import Link from "next/link";
import { DownloadButton } from "@/components/download-button";
import { Dance } from "@/components/hero";
import { Burst } from "@/components/intro";
import { ScrollMotion } from "@/components/scroll-motion";
import { Shell } from "@/components/shell";
import { Rise } from "@/components/split";
import type { Installer } from "@/lib/installers";
import { site, type Platform } from "@/lib/site";
import { cn } from "@/lib/utils";

/** What the page says about the file. Worked out in next.config.ts, as a page may not read files while it is drawn. */
const FILES = JSON.parse(process.env.INSTALLERS!) as Record<Platform, Installer | null>;

export function fileOf(platform: Platform) {
  const file = FILES[platform];
  if (!file) throw new Error(`There is no installer for ${platform}; see lib/site.ts`);
  return file;
}

export function DownloadHero({ system, needs, platform }: { system: string; needs: string; platform: Platform }) {
  const { href, size } = fileOf(platform);
  return (
    <section className="relative flex h-svh min-h-136 flex-col items-center overflow-x-clip px-5 pt-[10rem] text-center short:min-h-96 short:pt-[6.5rem]">
      <h1 className="text-[clamp(2rem,min(11.2vw,17svh),8.5rem)] leading-[0.95] font-semibold tracking-[-0.055em]">
        <Burst>{`Whelk for ${system}`}</Burst>
      </h1>
      <Dance />
      <div className="intro-drop mt-[clamp(1rem,4svh,2.5rem)] flex flex-col items-center gap-4 short:gap-2.5" style={{ "--i": 1 } as React.CSSProperties}>
        <DownloadButton href={href} system={system} note={`Version ${site.version}, only ${size}. ${needs}`} />
      </div>
    </section>
  );
}

const TONES = { light: "tone-light", vivid: "tone-vivid", deep: "tone-deep" };

/** One step: what to do on one side, what it looks like on the other. */
export function StepSheet({ tone, title, lead, steps, flip, id, children }: {
  tone: keyof typeof TONES;
  title: string;
  lead: React.ReactNode;
  steps: React.ReactNode[];
  flip?: boolean;
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={cn("sheet page-x scroll-mt-0 pt-[clamp(9rem,18vh,11rem)] pb-[clamp(7rem,17vh,11rem)]", TONES[tone])}>
      <div className="grid items-center gap-[clamp(2.5rem,5vw,5rem)] lg:grid-cols-2">
        <div className={cn(flip && "lg:order-last")}>
          <h2 className="title"><Rise>{title}</Rise></h2>
          <p className="fade mt-5 max-w-lg text-lg leading-snug tracking-[-0.015em] text-pretty opacity-80 md:text-xl md:leading-snug">{lead}</p>
          <ol className="mt-8 border-b border-current/20">
            {steps.map((step, i) => (
              <li key={i} className="flex gap-4 border-t border-current/20 py-4 text-[1.05rem] leading-snug tracking-[-0.012em]">
                <span aria-hidden className="w-5 shrink-0 font-semibold tabular-nums">{i + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
        {children}
      </div>
    </section>
  );
}

/** The app itself, photographed with a demo song and timer. */
export function TimerShots({ system }: { system: "mac" | "win" }) {
  return (
    <div className="grid gap-5">
      {[
        { file: "timer", alt: "The timer page in the open notch, with buttons for less time, more time and start.", height: 376 },
        { file: "pomodoro", alt: "A Pomodoro running in the notch: 24 minutes left, focus, round 1 of 4.", height: 376 },
      ].map(({ file, alt, height }) => (
        <div key={file}><Image src={`/download/${file}.png`} alt={alt} width={900} height={height} sizes="(min-width: 64rem) 36rem, 100vw" className="fade w-full drop-shadow-[0_18px_30px_rgb(0_0_0/0.22)]" /></div>
      ))}
      <div><Image src={`/download/settings-${system}.png`} alt="Whelk's settings, Notch tab: the switches for Timer, Pomodoro and stopwatch, and for Timers from other apps, are on." width={960} height={760} sizes="(min-width: 64rem) 36rem, 100vw" className="fade w-full rounded-[1.75rem] shadow-[0_18px_44px_rgb(0_0_0/0.24)]" /></div>
    </div>
  );
}

export function GoodToKnow({ platform, items, check, other }: {
  platform: Platform;
  items: [string, React.ReactNode][];
  /** Prints the file's fingerprint, to compare it. */
  check: string;
  other: { href: string; name: string };
}) {
  const { sha256 } = fileOf(platform);
  return (
    <section className="sheet tone-night isolate">
      <div className="page-x pt-[clamp(9rem,18vh,11rem)] pb-(--night)">
        <h2 className="title"><Rise>Good to know</Rise></h2>
        <dl className="mt-[clamp(2rem,6vh,4rem)] border-b border-white/20">
          {[
            ...items,
            ["Is this really the file?", (
              <>
                Run <code className="font-mono text-[0.9em] break-all text-white">{check}</code> and compare the result with{" "}
                <code className="font-mono text-[0.9em] break-all text-white">{sha256}</code>
              </>
            )] as const,
          ].map(([what, how]) => (
            <div key={what} className="grid gap-x-10 gap-y-1 border-t border-white/20 py-5 md:grid-cols-[1fr_1.6fr]">
              <dt className="text-xl leading-snug font-semibold tracking-[-0.025em]">{what}</dt>
              <dd className="leading-relaxed text-white/75">{how}</dd>
            </div>
          ))}
        </dl>
        <p className="note mt-8 flex flex-wrap gap-x-8 gap-y-2 text-white/75">
          <Link href={other.href} className="py-2 underline underline-offset-4 hover:text-white">{site.name} for {other.name}</Link>
          <Link href="/" className="py-2 underline underline-offset-4 hover:text-white">Back to {site.name}</Link>
          <a href={`mailto:${site.email}`} className="py-2 underline underline-offset-4 hover:text-white">Ask me something</a>
        </p>
      </div>
      <Shell night className="inset-x-0 bottom-0 h-(--night)" />
      <ScrollMotion />
    </section>
  );
}
