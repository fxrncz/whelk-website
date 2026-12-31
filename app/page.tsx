import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Downloads } from "@/components/downloads";
import { GlassNav } from "@/components/glass-nav";
import { Clock, Dance, PlayButton } from "@/components/hero";
import { Burst, Intro, Ripple } from "@/components/intro";
import { ScrollMotion } from "@/components/scroll-motion";
import { Scenes } from "@/components/scenes";
import { Shell } from "@/components/shell";
import { Rise } from "@/components/split";
import { States } from "@/components/states";
import { Systems } from "@/components/systems";
import { released, site } from "@/lib/site";

/** Set as lyrics: each line lights up as it passes the middle of the screen. */
const LYRICS = [
  "Something is usually playing.",
  "You just can't see what.",
  "So you go looking for the window,",
  "and lose your place.",
  "This one stays at the top,",
  "out of the way,",
  "until you reach for it.",
];

const QUESTIONS = [
  [
    "When can I install it?",
    released
      ? "Now. Pick your system at the bottom of this page, and follow the steps there."
      : "Not yet. It works, but there are no installers to share so far. They will appear at the bottom of this page.",
  ],
  [
    "What does macOS ask me to allow?",
    "Controlling Spotify. That is how it gets the cover and how the buttons work there. You are asked once and can change it in System Settings.",
  ],
  [
    "Does it go online?",
    "A little. To find lyrics, it sends the title and artist to lrclib.net, a free service. You can turn that off. On a Mac it also loads the cover from Spotify, and the artist's page when you click their name.",
  ],
  ["Can it start with my computer?", "Yes. There is a switch for that in its settings."],
] as const;

export default function Home() {
  return (
    <>
      <nav aria-label="Skip">
        <a href="#how" className="fixed top-3 left-3 z-70 -translate-y-20 rounded-full bg-black px-5 py-3 text-sm font-medium text-white focus:translate-y-0">
          Skip to content
        </a>
      </nav>
      <Intro />
      <ScrollMotion />
      <GlassNav />

      <main id="main">
        <div className="relative bg-black">
        {/* Where the hero would be if it scrolled away: the shell only turns while this can be seen. */}
        <div id="hero-span" aria-hidden className="absolute inset-x-0 top-0 h-svh" />
        <section data-section="main" className="hero relative isolate flex h-svh min-h-136 flex-col items-center overflow-hidden px-5 text-center short:min-h-96">
          <Shell watch="#hero-span" className="inset-0" />
          <Ripple />
          {/* The menu bar, on either side of the notch. */}
          <div className="absolute inset-x-0 top-0 flex h-[34px] items-center justify-between px-4 text-[0.8rem] font-medium tracking-[-0.01em] max-[22rem]:hidden sm:px-5">
            <span className="intro-side flex gap-5" style={{ "--side": "-2.5rem" } as React.CSSProperties}>
              <span className="font-bold">{site.name}</span>
              <a href={site.portfolio} className="hidden hover:underline md:inline">By Francis Oliver</a>
            </span>
            <span className="intro-side" style={{ "--side": "2.5rem" } as React.CSSProperties}>
              <Clock />
            </span>
          </div>

          <h1 className="mt-[clamp(4.75rem,11.5svh,8rem)] text-[clamp(4rem,min(15vw,24svh),12.5rem)] leading-[0.92] font-semibold tracking-[-0.06em] short:mt-16">
            <Burst>Glance up.</Burst>
          </h1>
          <Dance />
          <p className="intro-drop mt-[clamp(0.75rem,2svh,1.5rem)] max-w-[27rem] text-[1.05rem] leading-snug tracking-[-0.015em] text-balance md:text-xl md:leading-snug" style={{ "--i": 1 } as React.CSSProperties}>
            {site.name} keeps the song you&apos;re playing at the top edge of your screen. Point at it, and it opens.
          </p>
          <div data-horizon className="intro-drop mt-[clamp(0.75rem,2.6svh,1.75rem)] flex flex-col items-center gap-x-5 gap-y-3 sm:flex-row" style={{ "--i": 2 } as React.CSSProperties}>
            <PlayButton />
            <p className="text-sm tracking-[-0.01em] short:max-sm:hidden">
              {released ? "For macOS and Windows" : "Coming to macOS and Windows"}
            </p>
          </div>
        </section>

        <section data-section="main" data-tone="dark" className="sheet tone-deep page-x py-[clamp(9rem,32svh,18rem)] lg:pb-[calc(clamp(9rem,32svh,18rem)+3.5rem)]">
          <p className="text-[clamp(2.1rem,5.8vw,5.3rem)] leading-[1.08] font-bold tracking-[-0.045em]">
            {LYRICS.map((line) => (
              <span key={line} className="lyric block py-[0.16em]">{line} </span>
            ))}
          </p>
        </section>
        </div>

        <section id="how" data-section="how" aria-labelledby="how-title" className="sheet tone-light page-x -mt-9 pt-[clamp(5rem,14vh,9rem)] pb-[clamp(8rem,20vh,14rem)] lg:-mt-14">
          <SectionTitle id="how-title" title="What it does" note="Pick one and watch the top of the page." />
          <States />
          <div className="mt-[clamp(4rem,12vh,8rem)]">
            <Scenes />
          </div>
        </section>

        <section id="systems" data-section="systems" aria-labelledby="systems-title" className="sheet tone-vivid page-x pt-[clamp(5rem,14vh,9rem)] pb-[clamp(8rem,20vh,14rem)]">
          <SectionTitle id="systems-title" title="Mac or Windows" />
          <Systems />
        </section>

        <section id="questions" data-section="questions" aria-labelledby="questions-title" className="sheet tone-light page-x pt-[clamp(5rem,14vh,9rem)] pb-[clamp(9rem,24vh,16rem)]">
          <SectionTitle id="questions-title" title="Questions" />
          <Accordion type="single" collapsible className="rounded-[1.75rem] bg-white px-5 sm:px-7">
            {QUESTIONS.map(([question, answer]) => (
              <AccordionItem key={question} value={question} className="not-last:border-b not-last:border-black/10">
                <AccordionTrigger className="cursor-pointer items-center py-5 text-[clamp(1.1rem,1.9vw,1.5rem)] leading-tight font-medium tracking-[-0.025em] hover:no-underline">
                  {question}
                </AccordionTrigger>
                <AccordionContent className="max-w-2xl pb-6 text-base leading-relaxed tracking-[-0.01em] text-muted-foreground">
                  {answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        <div className="sheet tone-night isolate">
          <section id="download" data-section="download" data-tone="dark" aria-labelledby="download-title" className="page-x pt-[clamp(6rem,16vh,10rem)]">
            <h2 id="download-title" className="title pb-[clamp(2rem,6vh,4rem)]">
              <Rise>{released ? `Get ${site.name}` : "Almost ready"}</Rise>
            </h2>
            <Downloads />
          </section>
          <footer data-section="download" data-tone="dark" className="page-x note flex flex-wrap items-center justify-between gap-x-8 gap-y-2 pt-8 pb-(--night) text-white/70">
            <UnderlinedLink href={site.portfolio}>Made by Francis Oliver</UnderlinedLink>
            <UnderlinedLink href={`mailto:${site.email}`}>{site.email}</UnderlinedLink>
            <UnderlinedLink href="#main">Back to top</UnderlinedLink>
          </footer>
          {/* The shell again, at night. */}
          <Shell night className="inset-x-0 bottom-0 h-(--night)" />
          {/* The navigation folds up where this is seen. */}
          <div data-end aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-20" />
        </div>
      </main>
    </>
  );
}

function SectionTitle({ id, title, note }: { id: string; title: string; note?: string }) {
  return (
    <div className="pb-[clamp(1.5rem,4vh,3rem)]">
      <h2 id={id} className="title">
        <Rise>{title}</Rise>
      </h2>
      {note ? <p className="note mt-3 text-muted-foreground md:text-lg">{note}</p> : null}
    </div>
  );
}

function UnderlinedLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className="group relative py-2 transition-colors duration-300 hover:text-current">
      {children}
      <span className="absolute inset-x-0 bottom-1 h-px origin-right scale-x-0 bg-current transition-transform duration-500 ease-out-quint group-hover:origin-left group-hover:scale-x-100" />
    </a>
  );
}
