/** The one thing on the page that makes a sound, and what moves along with it. */
import { PREVIEW_MS } from "./tracks";

/** How many parts the sound is split into, from low to high. */
export const BANDS = 12;
const VOLUME = 0.8;
const FADE_S = 0.35;
const MIN_BEAT_MS = 300;
/** Highest part of the spectrum that is looked at: about 14 kHz. */
const LAST_BIN = 330;

interface Heard {
  /** 0..1 each, relative to how loud that part of this song has been lately. */
  bands: Float32Array;
  /** Jumps to 1 on a beat, and fades. */
  beat: number;
}
type Change = "playing" | "paused" | "ended" | "failed";

let audio: HTMLAudioElement | null = null;
let context: AudioContext | null = null;
let analyser: AnalyserNode | null = null;
let gain: GainNode | null = null;
let data: Uint8Array<ArrayBuffer>;
/** Where to begin once the file is there. In seconds. */
let begin = 0;

const listeners = new Set<(change: Change) => void>();
const tell = (change: Change) => listeners.forEach((run) => run(change));

const heard: Heard = { bands: new Float32Array(BANDS), beat: 0 };
const low = new Float32Array(BANDS);
const high = new Float32Array(BANDS);
/** The lowest notes as they were a frame ago, and how much they usually rise. */
const before = new Uint8Array(9);
let usual = 0;
let beatAt = 0;
let heardAt = 0;

/** Made with the first click: browsers allow no sound before that, and nobody else has to load it. */
function create() {
  const element = new Audio();
  element.crossOrigin = "anonymous"; // or it could be heard, but not analysed
  element.preload = "none";
  element.addEventListener("playing", () => {
    tell("playing");
    if (!frame) frame = requestAnimationFrame(tick);
  });
  element.addEventListener("pause", () => element.paused && !element.ended && tell("paused"));
  element.addEventListener("ended", () => tell("ended"));
  element.addEventListener("error", () => tell("failed"));
  element.addEventListener("loadedmetadata", () => {
    if (begin) element.currentTime = begin;
    begin = 0;
  });
  try {
    context = new AudioContext();
    analyser = context.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.45;
    data = new Uint8Array(analyser.frequencyBinCount);
    gain = context.createGain();
    context.createMediaElementSource(element).connect(analyser).connect(gain).connect(context.destination);
  } catch {
    analyser = null; // It plays without. The movement is made up then.
  }
  return element;
}

function listen(time: number) {
  const dt = Math.min((time - heardAt) / 1000, 0.1);
  heardAt = time;
  heard.beat *= Math.exp(-dt * 7);
  if (!audio || audio.paused) {
    for (let i = 0; i < BANDS; i++) heard.bands[i] *= Math.exp(-dt * 9);
    return;
  }
  analyser?.getByteFrequencyData(data);
  if (!analyser || !data.some(Boolean)) {
    // Nothing to go by: a browser may keep the sound of other sites to itself.
    if (audio.currentTime > 0.5 && audio.readyState > 2)
      for (let i = 0; i < BANDS; i++)
        heard.bands[i] = 0.5 + 0.45 * Math.sin(time * (0.005 + (i % 4) * 0.0016)) * Math.sin(time * 0.0023 + i * 1.7);
    return;
  }
  for (let i = 0; i < BANDS; i++) {
    // Each band is as much wider than the one below as an ear would have it.
    const from = i + Math.floor(LAST_BIN ** (i / BANDS));
    const to = i + 1 + Math.floor(LAST_BIN ** ((i + 1) / BANDS));
    let sum = 0;
    for (let k = from; k < to; k++) sum += data[k];
    const level = sum / (to - from) / 255;
    high[i] = Math.max(level, high[i] - (high[i] - level) * dt * 0.3);
    low[i] = Math.min(level, low[i] + (level - low[i]) * dt * 0.5);
    const value = Math.min(1, Math.max(0, (level - low[i]) / Math.max(high[i] - low[i], 0.12)));
    heard.bands[i] += (value - heard.bands[i]) * (value > heard.bands[i] ? 0.7 : 1 - Math.exp(-dt * 10));
  }
  // A beat is when the low notes rise much more at once than they usually do.
  let rise = 0;
  for (let k = 1; k < before.length; k++) {
    rise += Math.max(0, data[k] - before[k]);
    before[k] = data[k];
  }
  if (rise > usual * 2.2 + 24 && time - beatAt > MIN_BEAT_MS) {
    heard.beat = 1;
    beatAt = time;
  }
  usual += (rise - usual) * (1 - Math.exp(-dt * 1.5));
}

const followers = new Set<(heard: Readonly<Heard>) => void>();
let frame = 0;
let last = 0;
/** Runs while there is something to hear, and until it has died down. At most about 60 times a second. */
function tick(time: number) {
  frame = requestAnimationFrame(tick);
  if (time - last < 14) return;
  last = time;
  sound.heard(time);
  if (audio?.paused && heard.bands.every((band) => band < 0.01)) {
    heard.bands.fill(0);
    cancelAnimationFrame(frame);
    frame = 0;
  }
  followers.forEach((run) => run(heard));
}

export const sound = {
  /** Has to be called from a click, tap or key press the first time. `from` in milliseconds; without it, it goes on. */
  play(src: string, from?: number) {
    audio ??= create();
    // After an error the file has to be loaded again.
    if (audio.getAttribute("src") !== src || audio.error) {
      begin = (from ?? 0) / 1000;
      audio.src = src;
      low.fill(1);
      high.fill(0);
      usual = 0;
    } else if (from !== undefined) sound.seek(from);
    void context?.resume();
    if (gain && context) {
      gain.gain.cancelScheduledValues(context.currentTime);
      gain.gain.setValueAtTime(0, context.currentTime);
      gain.gain.linearRampToValueAtTime(VOLUME, context.currentTime + FADE_S);
    }
    audio.play().catch((error: DOMException) => {
      // Being skipped before it has begun is no failure, and a file that is missing tells by itself.
      if (error.name === "NotAllowedError") tell("paused");
    });
  },
  pause: () => audio?.pause(),
  seek(ms: number) {
    if (audio?.readyState) audio.currentTime = ms / 1000;
    else begin = ms / 1000;
  },
  /** Both in milliseconds. */
  position: () => (audio?.readyState ? audio.currentTime : begin) * 1000,
  duration: () => (audio && Number.isFinite(audio.duration) ? audio.duration * 1000 : PREVIEW_MS),
  /** What can be heard now. Worked out once per frame, however many ask. */
  heard(time: number): Readonly<Heard> {
    if (time - heardAt > 4) listen(time);
    return heard;
  },
  /** For what moves with the music: called for every frame while it plays. */
  follow(run: (heard: Readonly<Heard>) => void) {
    followers.add(run);
    return () => {
      followers.delete(run);
    };
  },
  subscribe(run: (change: Change) => void) {
    listeners.add(run);
    return () => {
      listeners.delete(run);
    };
  },
};
