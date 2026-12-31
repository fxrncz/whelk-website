import type { Metadata } from "next";
import { DownloadHero, fileOf, GoodToKnow, StepSheet, TimerShots } from "@/components/download-page";
import { InstallScene, SmartScreenScene } from "@/components/download-scenes";
import { site } from "@/lib/site";

const title = `Download ${site.name} for Windows`;
const description = "Install Whelk on Windows, and get past the SmartScreen warning.";
export const metadata: Metadata = { title, description, openGraph: { title, description, type: "website" } };

export default function WindowsDownload() {
  const { name } = fileOf("windows");
  return (
    <main id="windows">
      <DownloadHero platform="windows" system="Windows" needs="For 64-bit Windows 10 and 11." />

      <StepSheet
        id="steps"
        tone="light"
        title="Windows will ask first"
        lead="It warns about every app it hasn't seen often, unless the maker pays for a certificate. Whelk is a hobby project, so it has none. If you trust it, this lets it in."
        steps={[
          <>Open <b className="break-all">{name}</b> in your Downloads folder.</>,
          <>When you see <b>Windows protected your PC</b>, click <b>More info</b>.</>,
          <>Click <b>Run anyway</b>.</>,
        ]}
      >
        <SmartScreenScene file={name} />
      </StepSheet>

      <StepSheet
        flip
        tone="vivid"
        title="Click through"
        lead="The installer is a short one. The suggested answers are fine."
        steps={[
          <>Click <b>Next</b> until it installs.</>,
          <>Leave <b>Run Whelk</b> ticked, and click <b>Finish</b>.</>,
          <>Play something, and look at the top of your screen. There is nothing else to allow.</>,
        ]}
      >
        <InstallScene />
      </StepSheet>

      <StepSheet
        tone="light"
        title="Start a Pomodoro"
        lead="The timer, the Pomodoro and the stopwatch are already in the notch. Timers from the Windows Clock app show up too, while its window is open."
        steps={[
          <>Point at the notch to open it, and click the second dot.</>,
          <>Pick <b>Timer</b>, <b>Pomodoro</b> or <b>Stopwatch</b>, and press Start.</>,
          <>Not there? Click the shell next to the clock in the taskbar to open the settings. Under <b>Notch</b>, turn on <b>Timer, Pomodoro and stopwatch</b>, and <b>Timers from other apps</b>.</>,
        ]}
      >
        <TimerShots system="win" />
      </StepSheet>

      <GoodToKnow
        platform="windows"
        check={`Get-FileHash ~\\Downloads\\${name}`}
        other={{ href: site.pages.macos, name: "macOS" }}
        items={[
          ["My antivirus removed it", "Small, unsigned apps are sometimes flagged by mistake. Check the file as described below first. If it matches and you trust it, open Windows Security, then Virus & threat protection and Protection history, and allow it there."],
          ["What does it send?", "To find lyrics, the title and artist go to lrclib.net. You can turn lyrics off."],
          ["Can it start with my PC?", <>Yes. Turn on <b className="text-white">Start with Windows</b> in its settings.</>],
          ["How do I remove it?", "Open Settings, then Apps and Installed apps, find Whelk, and choose Uninstall."],
        ]}
      />
    </main>
  );
}
