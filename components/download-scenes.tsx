import { Check, LayoutGrid, MousePointer2 } from "lucide-react";
import Image from "next/image";
import icon from "@/app/icon.svg";
import { cn } from "@/lib/utils";
import styles from "./download-scenes.module.css";

/*
 * What a step looks like, drawn in CSS: the visitor's own screen has their name and apps in it, so
 * these are not photographs. They repeat while they can be seen; `scene` is for scroll-motion.tsx.
 */
function Screen({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div aria-hidden className={cn("scene", styles.screen, className)}>{children}</div>;
}
const App = ({ className }: { className?: string }) => <Image src={icon} alt="" width={96} height={96} unoptimized className={cn(styles.app, className)} />;
const Lights = () => <span className={styles.lights}><i /><i /><i /></span>;
/** Lies on what is clicked, and comes to it from the side. */
const Pointer = ({ className }: { className?: string }) => <MousePointer2 className={cn(styles.pointer, className)} />;

export function DragScene() {
  return (
    <Screen className={styles.drag}>
      <div className={styles.window}>
        <div className={styles.title}><Lights /><b>Whelk</b></div>
        <div className={styles.slots}>
          <div className={styles.slot}><App className={styles.ghost} /><span>Whelk</span></div>
          <div className={styles.slot}><span className={styles.folder}><LayoutGrid /></span><span>Applications</span></div>
          <div className={styles.carried}><App /><MousePointer2 className={styles.hand} /></div>
        </div>
      </div>
    </Screen>
  );
}

export function OpenAnywayScene() {
  return (
    <Screen className={styles.anyway}>
      <div className={styles.window}>
        <div className={styles.title}><Lights /><b>Privacy &amp; Security</b></div>
        <div className={styles.body}>
          <b>Security</b>
          <div className={styles.card}>
            <p>“Whelk” was blocked to protect your Mac.</p>
            <span className={cn(styles.button, styles.pressed)}>Open Anyway<Pointer /></span>
          </div>
        </div>
      </div>
    </Screen>
  );
}

export function SpotifyScene() {
  return (
    <Screen className={styles.prompt}>
      <div className={styles.alert}>
        <App />
        <b>“Whelk” wants access to control “Spotify”.</b>
        <p>Whelk shows the cover of the song you are playing in Spotify, and lets you pause and skip.</p>
        <div><span className={styles.button}>Don&apos;t Allow</span><span className={cn(styles.button, styles.main, styles.pressed)}>Allow<Pointer /></span></div>
      </div>
    </Screen>
  );
}

export function AccessScene() {
  return (
    <Screen className={styles.access}>
      <div className={styles.island}><i /><span>4:59</span></div>
      <div className={styles.window}>
        <div className={styles.title}><Lights /><b>Accessibility</b></div>
        <div className={styles.body}>
          <div className={styles.card}><App /><p><b>Whelk</b></p><span className={styles.onSwitch}><span className={styles.switch}><i /></span><Pointer /></span></div>
        </div>
      </div>
    </Screen>
  );
}

export function SmartScreenScene({ file }: { file: string }) {
  return (
    <Screen className={styles.smart}>
      <div className={styles.blue}>
        <b>Windows protected your PC</b>
        <p>Microsoft Defender SmartScreen prevented an unrecognized app from starting.</p>
        <div className={styles.swap}>
          <span><u>More info<Pointer className={styles.toMore} /></u></span>
          <p>App: {file}<br />Publisher: Unknown publisher</p>
        </div>
        <div className={styles.choices}><div><span className={cn(styles.runAnyway, styles.pressed)}>Run anyway</span><Pointer className={styles.toRun} /></div><span>Don&apos;t run</span></div>
      </div>
    </Screen>
  );
}

export function InstallScene() {
  return (
    <Screen className={styles.install}>
      <div className={cn(styles.window, styles.square)}>
        <div className={styles.title}><App /><b>Whelk Setup</b></div>
        <div className={styles.body}>
          <div className={styles.swap}>
            <div><p>Installing</p><span className={styles.progress}><i /></span></div>
            <div><p>Whelk has been installed.</p><p className={styles.tick}><i><Check /></i>Run Whelk</p></div>
          </div>
          <span className={cn(styles.button, styles.pressed)}>Finish</span>
        </div>
      </div>
    </Screen>
  );
}
