"use client";

import { useEffect, useRef } from "react";
import { nowPlaying, type NowPlaying } from "@/lib/island/now-playing";
import { sound } from "@/lib/island/sound";
import { TRACKS } from "@/lib/island/tracks";
import { AWAY_MS, drawsInSoftware, isLite, setLite } from "@/lib/quality";
import { cn } from "@/lib/utils";

/*
 * The wallpaper: the inside of a whelk, turning like a record while the island plays. It takes its
 * colours from the cover, as the app does. One full-screen fragment shader in plain WebGL.
 */

const VERTEX = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAGMENT = `
precision highp float;
uniform vec2 uRes;
uniform float uHorizon;           // where the text above ends, 0..1 from the bottom
uniform float uSpin;
uniform vec2 uLight;
uniform vec3 uFrom, uTo, uAccent;
uniform float uBeat;               // 0..1, swells with the bass
uniform vec2 uWave;                // a ring of light running outwards: how far, how bright
uniform float uNight;             // 1: rises out of the dark instead of the light

const float TAU = 6.2831853;
const float GROWTH = 0.74;        // log of how much wider the shell gets with every turn

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

// Height of the surface. w: 0..1 across one whorl. a: angle.
float surface(float w, float a, float detail) {
  float body = pow(max(sin(3.14159 * pow(w, 0.72)), 0.0), 0.62);
  float grooves = cos(TAU * 9.0 * w) * 0.022;
  float ribs = cos(a * 26.0 + w * 5.0) * 0.016 * smoothstep(0.0, 0.5, w);
  return body + (grooves + ribs) * detail;
}

void main() {
  vec2 px = gl_FragCoord.xy;
  float unit = max(uRes.y * 0.62, uRes.x * 0.46);
  vec2 p = (px - uRes * vec2(0.5, uHorizon * 0.47)) / unit;
  vec2 q = p * unit / (uRes.y * uHorizon * 0.53);  // 1 at the horizon
  p.y *= 1.12;                                     // seen slightly from below
  p *= 1.0 - 0.045 * uBeat;
  float up = px.y / uRes.y;

  float r = max(length(p), 1e-4);
  float raw = atan(p.y, p.x);
  float a = raw + uSpin;
  float turn = log(r) / GROWTH - a / TAU;
  float w = fract(turn);

  // Fine lines fade out where they would be smaller than a pixel.
  float detail = smoothstep(0.03, 0.16, r);
  float e = 0.004;
  float h = surface(w, a, detail);
  float dw = (surface(min(w + e, 1.0), a, detail) - surface(max(w - e, 0.0), a, detail)) / (2.0 * e);
  float da = (surface(w, a + e, detail) - surface(w, a - e, detail)) / (2.0 * e);

  vec2 radial = p / r;
  vec2 tangent = vec2(-radial.y, radial.x);
  vec2 slope = radial * (dw / GROWTH) + tangent * (da - dw / TAU);
  vec3 n = normalize(vec3(-slope * 0.62, 1.0));
  vec3 l = normalize(vec3(uLight, 0.85));
  float lit = max(dot(n, l), 0.0);
  float shine = pow(max(dot(n, normalize(l + vec3(0.0, 0.0, 1.0))), 0.0), 34.0);
  float rim = pow(1.0 - n.z, 2.0);

  // Deep in the seam, the cover's two colours over the body, mother-of-pearl where it catches light.
  vec3 body = mix(uTo, uFrom, smoothstep(0.1, 0.95, lit * 0.75 + h * 0.3));
  body = mix(body, uAccent, smoothstep(0.62, 1.0, lit) * 0.75);
  body *= mix(0.5, 1.0, smoothstep(0.0, 0.42, h));
  body += rim * uAccent * 0.16;
  body += shine * mix(vec3(1.0), uAccent, 0.25) * 0.55;
  float ring = (r - uWave.x) * 7.0;
  body = mix(body, mix(uAccent, vec3(1.0), 0.45), exp(-ring * ring) * uWave.y * smoothstep(0.0, 0.5, h));
  body = mix(mix(uFrom, uAccent, 0.6), body, smoothstep(0.004, 0.022, r));

  // Everything above and far away dissolves into the light.
  vec3 sky = mix(mix(vec3(1.0), uAccent, 0.5), mix(vec3(1.0), uAccent, 0.16), smoothstep(uHorizon, 1.0, up));
  sky = mix(sky, uTo * 0.2, uNight);                // the same as tone-night in globals.css
  float mist = smoothstep(0.42, 1.0, length(q * vec2(0.34, 1.0)) * smoothstep(-0.7, 0.7, q.y));
  vec3 color = mix(body, sky, mist);

  color += (hash(px) - 0.5) * 0.075 * (1.0 - mist * uNight);
  gl_FragColor = vec4(color, 1.0);
}`;

/** Most pixels to draw per frame. Beyond this the picture is scaled up, which its softness hides. */
const MAX_PIXELS = 1_500_000;
const SPEED = 0.16;
/** Before anything has been played. */
const IDLE_SPEED = 0.07;
/** Until about then the black of the intro is in front. */
const INTRO_MS = 1300;
/** Draws at most about 60 times a second, also on 120 Hz screens. */
const MIN_FRAME_MS = 14;

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** Compiles in the background where the browser can, as that may take a slow device a second. */
function prepare(canvas: HTMLCanvasElement, night: boolean, watch: Element) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl || drawsInSoftware(gl)) {
    setLite();
    // One shell is enough then; the end of the page keeps its glow.
    if (!gl || night) return;
  }
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  const background = gl.getExtension("KHR_parallel_shader_compile");
  let stop: (() => void) | undefined;
  let frame = 0;
  const ready = () => {
    if (background && !gl.isContextLost() && !gl.getProgramParameter(program, background.COMPLETION_STATUS_KHR))
      frame = requestAnimationFrame(ready);
    else if (gl.getProgramParameter(program, gl.LINK_STATUS)) stop = start(canvas, gl, program, night, watch);
  };
  ready();
  return () => {
    cancelAnimationFrame(frame);
    stop?.();
  };
}

function start(canvas: HTMLCanvasElement, gl: WebGLRenderingContext, program: WebGLProgram, night: boolean, watch: Element) {
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "p");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const [uRes, uHorizon, uSpin, uLight, uFrom, uTo, uAccent, uBeat, uWave] = ["uRes", "uHorizon", "uSpin", "uLight", "uFrom", "uTo", "uAccent", "uBeat", "uWave"].map(at);
  gl.uniform1f(at("uNight"), night ? 1 : 0);

  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let now: NowPlaying | null = null;
  const colors = new Float32Array(9);
  const target = new Float32Array(9);
  let horizon = night ? 0.88 : 0.5;
  // How much of the full resolution to draw. Goes down when frames take too long.
  let detail = isLite() ? 0.6 : 1;
  let slow = 0;
  let frozen = false;
  let spin = 0.6;
  // On arrival it is still slowing down, as if the record had just been put on.
  let speed = night || still.matches || performance.now() > 5000 ? 0 : 4.5;
  const light = { x: -0.45, y: 0.6, toX: -0.45, toY: 0.6 };
  let pulse = 0;
  const wave = { at: 9, light: 0 };
  let visible = true;
  let lost = false;
  let frame = 0;
  let last = 0;

  const draw = () => {
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uHorizon, horizon);
    gl.uniform1f(uSpin, spin);
    gl.uniform2f(uLight, light.x, light.y);
    gl.uniform1f(uBeat, pulse);
    gl.uniform2f(uWave, wave.at, wave.light);
    gl.uniform3fv(uFrom, colors.subarray(0, 3));
    gl.uniform3fv(uTo, colors.subarray(3, 6));
    gl.uniform3fv(uAccent, colors.subarray(6, 9));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const tick = (time: number) => {
    if (last && time - last < MIN_FRAME_MS) {
      frame = requestAnimationFrame(tick);
      return;
    }
    // Late more often than not: draw less, then blur less, and in the end hold still.
    const late = last ? time - last : 0;
    // After the first step 30 a second will do; some phones allow no more to save power.
    if (late > (detail < 1 ? 40 : 24) && late < AWAY_MS) slow += late > 200 ? 5 : 1;
    else if (late) slow = Math.max(0, slow - 1);
    if (slow > 30) {
      slow = 0;
      if (detail > 0.4) {
        if (detail < 1) setLite();
        detail *= 0.65;
        resize();
      } else {
        setLite();
        frozen = true;
      }
    }
    const dt = last ? Math.min((time - last) / 1000, 0.05) : 1 / 60;
    last = time;
    const toSpeed = frozen || !now ? 0 : now.playing ? SPEED : now.started ? 0 : IDLE_SPEED;
    if (time > INTRO_MS) speed += (toSpeed - speed) * (1 - Math.exp(-dt * 1.8));
    spin = (spin + speed * dt) % (Math.PI * 2);
    const { beat } = sound.heard(time);
    // One ring at a time, and never a flash: it only ever lights up a part of the shell.
    if (beat > 0.9 && wave.at > 0.75) wave.at = 0;
    wave.at = Math.min(9, wave.at + dt * 1.5);
    wave.light = 0.6 * Math.max(0, 1 - wave.at / 1.6);
    pulse += (beat - pulse) * (1 - Math.exp(-dt * 20));
    const blend = 1 - Math.exp(-dt * 3.2);
    let changing = 0;
    for (let i = 0; i < 9; i++) {
      colors[i] += (target[i] - colors[i]) * blend;
      changing = Math.max(changing, Math.abs(target[i] - colors[i]));
    }
    light.x += (light.toX - light.x) * blend;
    light.y += (light.toY - light.y) * blend;
    draw();
    // Paused and settled: nothing more to draw.
    const moving =
      toSpeed > 0 || speed > 0.002 || pulse > 0.004 || wave.light > 0 || changing > 0.003 ||
      Math.abs(light.toX - light.x) + Math.abs(light.toY - light.y) > 0.004;
    frame = visible && moving ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => {
    if (!now || !visible || lost) return;
    if (still.matches) {
      colors.set(target);
      draw();
    } else if (!frame) {
      last = 0;
      frame = requestAnimationFrame(tick);
    }
  };

  const follow = (next: NowPlaying) => {
    const changed = now && next.index !== now.index;
    const { from, to, accent } = TRACKS[next.index];
    target.set([...rgb(from), ...rgb(to), ...rgb(accent)]);
    if (!now) {
      colors.set(target);
      canvas.style.opacity = "1";
    }
    now = next;
    if (changed && !still.matches && !frozen) speed = 3.2; // a push, as if someone turned the record
    wake();
  };

  const text = night ? null : canvas.closest("section")?.querySelector<HTMLElement>("[data-horizon]");
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const scale = Math.min(devicePixelRatio || 1, 2, Math.sqrt(MAX_PIXELS / (w * h))) * detail;
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    // The shell stays below the text. Its offset, as its position on screen moves during the intro.
    if (text) horizon = Math.max(0.2, 1 - (text.offsetTop + text.offsetHeight) / h);
    if (now && !lost) draw();
  };
  const size = new ResizeObserver(() => {
    resize();
    wake();
  });
  size.observe(canvas);
  // Its size changes when the font arrives.
  if (text) size.observe(text);
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) return wake();
    cancelAnimationFrame(frame);
    frame = 0;
  });
  seen.observe(watch);
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !visible) return;
    light.toX = (e.clientX / innerWidth - 0.5) * 1.5;
    light.toY = (0.5 - e.clientY / innerHeight) * 1.1 + 0.35;
    if (!still.matches) wake();
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  // The gradient behind the canvas takes over.
  const onLost = () => {
    canvas.style.opacity = "0";
    cancelAnimationFrame(frame);
    frame = 0;
    lost = true;
  };
  canvas.addEventListener("webglcontextlost", onLost);
  const unfollow = nowPlaying.subscribe(follow);
  follow(nowPlaying.get());

  return () => {
    cancelAnimationFrame(frame);
    size.disconnect();
    seen.disconnect();
    window.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("webglcontextlost", onLost);
    unfollow();
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };
}

/**
 * `watch` names the element whose visibility decides whether to draw, for when the shell itself is
 * covered rather than scrolled away. The night version is only set up once it is near.
 */
export function Shell({ night = false, watch, className }: { night?: boolean; watch?: string; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const begin = () => prepare(element, night, (watch && document.querySelector(watch)) || element);
    if (!night) return begin();
    let stop: (() => void) | undefined;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        stop = begin();
      },
      { rootMargin: "60%" },
    );
    near.observe(element);
    return () => {
      near.disconnect();
      stop?.();
    };
  }, [night, watch]);
  return (
    <div aria-hidden className={cn("absolute -z-10", night ? "shell-night" : "shell", className)}>
      {/* Seen only where there is no WebGL. */}
      <canvas ref={canvas} className="relative size-full opacity-0" />
    </div>
  );
}
