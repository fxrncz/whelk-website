"use client";

import { ArrowDownToLine, CircleQuestionMark, Laptop, PanelTop, Shell } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import styles from "./glass-nav.module.css";

const ITEMS = [
  { id: "main", name: "Whelk", Icon: Shell },
  { id: "how", name: "Features", Icon: PanelTop },
  { id: "systems", name: "Systems", Icon: Laptop },
  { id: "questions", name: "Questions", Icon: CircleQuestionMark },
  { id: "download", name: "Download", Icon: ArrowDownToLine },
] as const;

/**
 * The bar at the bottom: a piece of grainy glass. The section you are in sits under a lens, which
 * slides to whatever you point at. Over a dark section the glass turns dark.
 *
 * Sections announce themselves with `data-section` (the item to light up) and `data-tone="dark"`.
 */
export function GlassNav() {
  const bar = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState("main");
  const [pointed, setPointed] = useState<string | null>(null);
  const [dark, setDark] = useState(false);
  const lens = useRefraction(bar);

  // Which section is in the middle of the screen, and which is behind the bar.
  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>("[data-section]");
    const watch = (margin: string, enter: (section: HTMLElement) => void) => {
      const observer = new IntersectionObserver(
        (entries) => entries.forEach((e) => e.isIntersecting && enter(e.target as HTMLElement)),
        { rootMargin: margin },
      );
      sections.forEach((section) => observer.observe(section));
      return observer;
    };
    const middle = watch("-50% 0px -50% 0px", (s) => setActive(s.dataset.section!));
    let behind: IntersectionObserver | undefined;
    const place = () => {
      behind?.disconnect();
      const element = bar.current;
      if (!element) return;
      // Where it rests, not where it is: it may still be sliding in.
      const line = Math.round(innerHeight - parseFloat(getComputedStyle(element).bottom) - element.offsetHeight / 2);
      behind = watch(`${-line}px 0px ${line + 1 - innerHeight}px 0px`, (s) => setDark(s.dataset.tone === "dark"));
    };
    place();
    window.addEventListener("resize", place);
    return () => {
      middle.disconnect();
      behind?.disconnect();
      window.removeEventListener("resize", place);
    };
  }, []);

  // The lens takes the place and width of its item.
  const target = pointed ?? active;
  useEffect(() => {
    const ul = list.current;
    if (!ul) return;
    const place = () => {
      const item = ul.querySelector<HTMLElement>(`[data-item="${target}"]`);
      if (!item) return;
      ul.style.setProperty("--x", `${item.offsetLeft}px`);
      ul.style.setProperty("--w", `${item.offsetWidth}px`);
      ul.dataset.ready = "";
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(ul);
    return () => observer.disconnect();
  }, [target]);

  return (
    <nav ref={bar} aria-label="On this page" className={styles.bar} data-dark={dark || undefined}>
      {lens}
      <ul ref={list} onPointerLeave={() => setPointed(null)}>
        {ITEMS.map(({ id, name, Icon }) => (
          <li key={id} data-item={id} onPointerEnter={(e) => e.pointerType === "mouse" && setPointed(id)}>
            <a href={`#${id}`} aria-current={active === id ? "location" : undefined}>
              <Icon aria-hidden strokeWidth={1.9} />
              {name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** How far in from the edge the glass is curved, and how far it shifts what is behind it, in px. */
const BEZEL = 18;
const STRENGTH = 38;

/**
 * Bends the page at the edges of the glass, as thick glass does. Only Chromium can use an SVG filter
 * on what is behind an element; other browsers keep the plain frosted glass from the stylesheet.
 */
function useRefraction(target: React.RefObject<HTMLElement | null>) {
  const id = `glass-${useId().replace(/[^\w-]/g, "")}`;
  const [map, setMap] = useState<{ width: number; height: number; url: string } | null>(null);

  useEffect(() => {
    const element = target.current;
    if (!element || !("userAgentData" in navigator)) return;
    if (matchMedia("(prefers-reduced-transparency: reduce)").matches) return;
    const observer = new ResizeObserver(() => {
      const width = element.offsetWidth;
      const height = element.offsetHeight;
      setMap((old) =>
        old?.width === width && old.height === height ? old : { width, height, url: edgeMap(width, height) },
      );
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [target]);

  useEffect(() => {
    if (map) target.current?.style.setProperty("--refraction", `url(#${id})`);
  }, [map, id, target]);

  if (!map) return null;
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <filter id={id} x="0" y="0" width={map.width} height={map.height} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
        <feImage href={map.url} x="0" y="0" width={map.width} height={map.height} result="map" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale={STRENGTH} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}

/** For every pixel of a pill, which way (red: x, green: y) and how much its surface leans. */
function edgeMap(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!;
  const image = context.createImageData(width, height);
  const radius = height / 2;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // From the nearest point on the pill's centre line.
      const dx = x + 0.5 - Math.max(radius, Math.min(width - radius, x + 0.5));
      const dy = y + 0.5 - radius;
      const distance = Math.hypot(dx, dy) || 1;
      const depth = Math.max(0, Math.min(1, 1 - (radius - distance) / BEZEL));
      const lean = depth * depth * 0.5;
      const i = (y * width + x) * 4;
      image.data[i] = 255 * (0.5 - (dx / distance) * lean);
      image.data[i + 1] = 255 * (0.5 - (dy / distance) * lean);
      image.data[i + 2] = 128;
      image.data[i + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}
