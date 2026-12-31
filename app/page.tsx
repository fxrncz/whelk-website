import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Downloads } from "@/components/downloads";
import { GlassNav } from "@/components/glass-nav";
import { Clock, NextSong } from "@/components/hero";
import { Island } from "@/components/island";
import { ScrollMotion } from "@/components/scroll-motion";
import { Shell } from "@/components/shell";
import { Rise } from "@/components/split";
import { States } from "@/components/states";
import { released, site } from "@/lib/site";

const STATEMENT =
  "Something is usually playing. This keeps it at the edge of the screen, where you can see it without looking for it, and stays out of the way until you reach for it.";

const DETAILS = [
  ["Fits around the camera", "On a MacBook with a notch, it widens so nothing hides behind it."],
  ["Lyrics on the lock screen", "Lock your Mac while Spotify plays, and the words follow along, when they can be found."],
  ["Takes its colour from the cover", "The bars and the progress line match whatever is playing."],
  ["Jumps to the source", "Click the cover or the title to bring up your player."],
  ["Leaves fullscreen alone", "It hides while a game, a video or a presentation has the whole screen."],
  ["No extra window", "Nothing in the Dock or the taskbar. Settings and Quit are behind its small icon."],
] as const;

const COMPARISON = [
  ["Plays along with", "Spotify, browsers and other media apps", "Any app that uses Windows media controls"],
  ["Asks permission for", "Controlling Spotify, once", "Nothing"],
  ["Sits", "Top centre, on every desktop, around the camera if there is one", "Top centre of the main screen"],
  ["Lock screen", "Spotify's song, with lyrics when found", "Not shown"],
] as const;

const QUESTIONS = [
  [
    "When can I install it?",
    released
      ? "Now. The installers are at the bottom of this page."
      : "Not yet. It works, but there are no installers to share so far. They will appear at the bottom of this page.",
  ],
  [
    "What does macOS ask me to allow?",
    "Controlling Spotify. That is how it gets the cover and how the buttons work there. You are asked once and can change it in System Settings.",
  ],
  [
    "Does it go online?",
    "On a Mac, yes, for three things: the cover from Spotify, the artist's page when you click their name, and lyrics for the lock screen. For lyrics it sends the title and artist to lrclib.net, a free service. You can turn that off. On Windows it doesn't need to.",
  ],
  ["Can it start with my computer?", "Yes. There is a switch for that in its settings."],
] as const;

export default function Home() {
  return (
    <>
      <a href="#how" className="fixed top-3 left-3 z-70 -translate-y-20 rounded-full bg-black px-5 py-3 text-sm font-medium text-white focus:translate-y-0">
        Skip to content
      </a>
      <Island />
      {/* The black the page opens with, on its way to becoming the island. */}
      <div aria-hidden className="cover pointer-events-none fixed inset-0 z-60 bg-black" />
      <ScrollMotion />
      <GlassNav />

      <main id="main">
        <section data-section="main" className="relative isolate flex h-svh min-h-136 flex-col items-center overflow-hidden px-5 text-center short:min-h-96">
          <Shell />
          {/* The menu bar, on either side of the notch. */}
          <div className="absolute inset-x-0 top-0 flex h-[34px] items-center justify-between px-4 text-[0.8rem] font-medium tracking-[-0.01em] max-[22rem]:hidden sm:px-5">
            <span className="flex gap-5">
              <span className="font-bold">{site.name}</span>
              <a href={site.portfolio} className="hidden hover:underline md:inline">By Francis Oliver</a>
            </span>
            <Clock />
          </div>

          <h1 className="intro-drop mt-[clamp(4.75rem,11.5svh,8rem)] text-[clamp(4rem,min(15vw,24svh),12.5rem)] leading-[0.92] font-semibold tracking-[-0.06em] short:mt-16">
            Glance up.
          </h1>
          <p className="intro-drop mt-[clamp(0.75rem,2svh,1.5rem)] max-w-[27rem] text-[1.05rem] leading-snug tracking-[-0.015em] text-balance md:text-xl md:leading-snug" style={{ "--i": 1 } as React.CSSProperties}>
            {site.name} keeps the song you&apos;re playing at the top edge of your screen. Point at it, and it opens.
          </p>
          <div data-horizon className="intro-drop mt-[clamp(0.75rem,2.6svh,1.75rem)] flex flex-col items-center gap-x-5 gap-y-3 sm:flex-row" style={{ "--i": 2 } as React.CSSProperties}>
            <NextSong />
            <p className="text-sm tracking-[-0.01em] short:max-sm:hidden">
              {released ? "For macOS and Windows" : "Coming to macOS and Windows"}
            </p>
          </div>
        </section>

        <section data-section="main" className="page-x py-[clamp(6rem,20vh,13rem)]">
          <p className="max-w-[24em] text-[clamp(1.6rem,3.6vw,3.25rem)] leading-[1.14] font-semibold tracking-[-0.035em]">
            {STATEMENT.split(" ").map((word, i) => (
              <span key={i} className="word">{word} </span>
            ))}
          </p>
        </section>

        <section id="how" data-section="how" aria-labelledby="how-title" className="page-x scroll-mt-20 pb-[clamp(5rem,16vh,11rem)]">
          <SectionTitle id="how-title" title="What it does" note="Pick one and watch the top of the page." />
          <States />
          <ul className="mt-[clamp(3rem,9vh,6.5rem)] grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {DETAILS.map(([name, text]) => (
              <li key={name}>
                <div className="fade max-w-sm">
                  <h3 className="text-lg font-semibold tracking-[-0.02em]">{name}</h3>
                  <p className="note mt-1 text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="systems" data-section="systems" aria-labelledby="systems-title" className="page-x scroll-mt-20 pb-[clamp(5rem,16vh,11rem)]">
          <SectionTitle id="systems-title" title="Mac or Windows" />
          <table className="w-full table-fixed text-left note">
            <thead>
              <tr className="border-b border-black/15 align-baseline">
                <th className="w-[28%] py-4 lg:w-1/3"><span className="sr-only">Difference</span></th>
                <th scope="col" className="py-4 pr-4 text-[clamp(1.25rem,2.6vw,2rem)] font-semibold tracking-[-0.03em]">macOS</th>
                <th scope="col" className="py-4 text-[clamp(1.25rem,2.6vw,2rem)] font-semibold tracking-[-0.03em]">Windows</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON.map(([what, mac, windows]) => (
                <tr key={what} className="border-b border-black/15 align-baseline">
                  <th scope="row" className="py-4 pr-4 font-normal text-muted-foreground">{what}</th>
                  <td className="py-4 pr-4 lg:pr-16">{mac}</td>
                  <td className="py-4 lg:pr-16">{windows}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section id="questions" data-section="questions" aria-labelledby="questions-title" className="page-x scroll-mt-20 pb-[clamp(6rem,20vh,13rem)]">
          <SectionTitle id="questions-title" title="Questions" />
          <Accordion type="single" collapsible className="rounded-[1.75rem] bg-muted px-5 sm:px-7">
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

        <section id="download" data-section="download" data-tone="dark" aria-labelledby="download-title" className="page-x bg-black pt-[clamp(6rem,16vh,10rem)] text-white">
          <h2 id="download-title" className="title pb-[clamp(2rem,6vh,4rem)]">
            <Rise>{released ? `Get ${site.name}` : "Almost ready"}</Rise>
          </h2>
          <Downloads />
        </section>
      </main>

      <footer data-section="download" data-tone="dark" className="page-x note flex flex-wrap items-center justify-between gap-x-8 gap-y-2 bg-black pt-8 pb-32 text-white/60">
        <UnderlinedLink href={site.portfolio}>Made by Francis Oliver</UnderlinedLink>
        <UnderlinedLink href={`mailto:${site.email}`}>{site.email}</UnderlinedLink>
        <UnderlinedLink href="#main">Back to top</UnderlinedLink>
      </footer>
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
