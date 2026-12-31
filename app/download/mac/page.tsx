import type { Metadata } from "next";
import { DownloadHero, fileOf, GoodToKnow, StepSheet, TimerShots } from "@/components/download-page";
import { AccessScene, DragScene, OpenAnywayScene, SpotifyScene } from "@/components/download-scenes";
import { site } from "@/lib/site";

const title = `Download ${site.name} for macOS`;
const description = "Install Whelk on a Mac, open it for the first time, and allow what it needs for Spotify and the Clock app.";
export const metadata: Metadata = { title, description, openGraph: { title, description, type: "website" } };

export default function MacDownload() {
  const { name } = fileOf("macos");
  return (
    <main id="mac">
      <DownloadHero platform="macos" system="macOS" needs="For Macs with Apple silicon, M1 or later." />

      <StepSheet
        id="steps"
        tone="light"
        title="Drag it in"
        lead="Like any Mac app that doesn't come from the App Store."
        steps={[
          <>Open <b className="break-all">{name}</b> in your Downloads folder.</>,
          <>Drag <b>Whelk</b> onto the <b>Applications</b> folder next to it.</>,
          <>Open Whelk from Applications, not from this window.</>,
        ]}
      >
        <DragScene />
      </StepSheet>

      <StepSheet
        flip
        tone="vivid"
        title="Say yes, once"
        lead="macOS stops Whelk the first time, because Apple hasn't checked it. That takes a paid developer account, and Whelk is a hobby project. If you trust it, this lets it in."
        steps={[
          <>When macOS says it could not verify Whelk, click <b>Done</b>. Not Move to Trash.</>,
          <>Open <b>System Settings</b>, then <b>Privacy &amp; Security</b>, and scroll down to Security.</>,
          <>Next to Whelk, click <b>Open Anyway</b>, and confirm with your password.</>,
        ]}
      >
        <OpenAnywayScene />
      </StepSheet>

      <StepSheet
        tone="deep"
        title="Let it see Spotify"
        lead="This is how Whelk gets the cover, and how its buttons pause and skip. Browsers and other apps need no permission."
        steps={[
          <>Play something in Spotify. Your Mac asks whether Whelk may control it. Click <b>Allow</b>, or <b>OK</b> on an older macOS.</>,
          <>Clicked the wrong one? Go to <b>Privacy &amp; Security</b>, then <b>Automation</b>, and turn on Spotify under Whelk.</>,
        ]}
      >
        <SpotifyScene />
      </StepSheet>

      <StepSheet
        flip
        tone="light"
        title="Start a Pomodoro"
        lead="The timer, the Pomodoro and the stopwatch are already in the notch. They need no permission."
        steps={[
          <>Point at the notch to open it. Swipe sideways with two fingers, or click the second dot.</>,
          <>Pick <b>Timer</b>, <b>Pomodoro</b> or <b>Stopwatch</b>, and press Start.</>,
          <>Not there? Click the shell in the menu bar, then <b>Settings…</b> and <b>Notch</b>, and turn on <b>Timer, Pomodoro and stopwatch</b>.</>,
        ]}
      >
        <TimerShots system="mac" />
      </StepSheet>

      <StepSheet
        tone="vivid"
        title="Bring in the Clock app"
        lead="Timers you start in Clock can count down in the notch too. To read them, Whelk needs one more permission. What it reads stays on your Mac."
        steps={[
          <>In the notch, open the <b>Timer</b> page and click <b>Show other apps&apos; timers</b>. The right list opens in System Settings.</>,
          <>Turn on <b>Whelk</b> there. The list is called Accessibility, or System &amp; App Protection Override on macOS 27.</>,
          <>Start a timer in Clock, and look up.</>,
          <>After an update of Whelk, do this once more. macOS sees each version as a new app.</>,
        ]}
      >
        <AccessScene />
      </StepSheet>

      <GoodToKnow
        platform="macos"
        check={`shasum -a 256 ~/Downloads/${name}`}
        other={{ href: site.pages.windows, name: "Windows" }}
        items={[
          ["What does it send?", "To find lyrics, the title and artist go to lrclib.net. You can turn lyrics off. It also loads the cover from Spotify, and the artist's page when you click their name."],
          ["Can it start with my Mac?", <>Yes. Turn on <b className="text-white">Open at login</b> in its settings.</>],
          ["How do I remove it?", "Quit it from the shell in the menu bar, then drag it from Applications to the Trash."],
        ]}
      />
    </main>
  );
}
