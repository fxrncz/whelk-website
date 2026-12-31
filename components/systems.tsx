import { cn } from "@/lib/utils";
import styles from "./systems.module.css";

const SYSTEMS = [
  {
    id: "mac",
    name: "macOS",
    facts: [
      ["Plays along with", "Spotify, browsers and other media apps"],
      ["Sits", "At the top of every desktop, around the camera if there is one"],
      ["When you lock it", "Shows the song and its lyrics on the lock screen, while Spotify plays"],
      ["Asks permission", "To control Spotify, once"],
    ],
  },
  {
    id: "windows",
    name: "Windows",
    facts: [
      ["Plays along with", "Any app that uses Windows media controls"],
      ["Sits", "At the top of your main screen"],
      ["When you step away", "Fills the screen with the song and its lyrics after two minutes, while Spotify plays"],
      ["Asks permission", "For nothing"],
    ],
  },
] as const;

/** A switch between the two systems, and a desktop that changes with it. Radio buttons and CSS only. */
export function Systems() {
  return (
    <div className={styles.systems}>
      <fieldset className={styles.switch}>
        <legend className="sr-only">Choose a system</legend>
        {SYSTEMS.map(({ id, name }, i) => (
          <label key={id}>
            <input type="radio" name="system" value={id} defaultChecked={i === 0} />
            {name}
          </label>
        ))}
      </fieldset>

      <div className={styles.desk} aria-hidden>
        <div className={styles.screen}>
          <div className={styles.menuBar}><b>Whelk</b><span>9:41</span></div>
          <div className={styles.window}><span><i /><i /><i /></span></div>
          <div className={styles.island}><i /><b /></div>
          <div className={styles.dock}><i /><i /><i /><i /><i /></div>
          <div className={styles.taskbar}><i /><i /><i /><i /><i /></div>
        </div>
      </div>

      {SYSTEMS.map(({ id, facts }) => (
        <dl key={id} className={cn(styles.facts, styles[id])}>
          {facts.map(([what, how]) => (
            <div key={what}>
              <dt>{what}</dt>
              <dd>{how}</dd>
            </div>
          ))}
        </dl>
      ))}
    </div>
  );
}
