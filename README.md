# di-website

The download page for Whelk, the app in `../dynamic-island`.

```sh
npm run dev      # http://localhost:3000
npm run build && npm start
npm run lint
```

Built with Next.js 16, Tailwind CSS 4, shadcn/ui (Radix) and Lenis for smooth scrolling. The wallpaper is plain WebGL.

## Naming and releasing

Edit [`lib/site.ts`](lib/site.ts):

- `name`: the app's name.
- `url`: the subdomain, for link previews.
- `downloads`: links to the installers. While both are `null`, the page says the app is not out yet.
- `version`: keep in step with `../dynamic-island/src-tauri/tauri.conf.json`.

The app's repository is private, so links to its GitHub releases will not work for visitors. Host the installers somewhere public.

## Where things are

- `app/page.tsx`: the page and its text
- `app/globals.css`: colours, type and everything that moves while scrolling. The page is painted with the colours of the song: use `tone-light`, `tone-vivid`, `tone-deep` or `tone-night`, with `sheet` for a section that slides over the one before
- `components/island.tsx`: the live demo. `lib/island/` holds the app's own shapes and springs; if those change in the app, copy them here
- `components/scroll-motion.tsx`: decides when things move, by class name. The movement itself is CSS
- `components/scenes.tsx`: the small scenes under "What it does"
- `components/systems.tsx`: the switch between macOS and Windows, CSS only
- `components/intro.tsx`: the opening animation, CSS only. Its two times, `--intro` and `--landed`, are in `app/globals.css`, and the rest of the page follows them
- `lib/quality.ts`: `data-lite` for slow devices, which turns off the blur behind glass. The shell also lowers its own resolution, and in the end holds still
- `components/shell.tsx`: the wallpaper, one fragment shader. Follows the song on the demo island through `lib/island/now-playing.ts`
- `components/glass-nav.tsx`: the glass navigation. At the end of the page (`data-end`) it folds into a circle. To add an item, extend `ITEMS` and give its section an `id` and `data-section`; dark sections need `data-tone="dark"`
- `components/hero.tsx`: the hero's button and clock
- `components/ui/`: shadcn components. Add more with `npx shadcn@latest add <name>`
- `.claude/skills/`: motion and design skills copied from the portfolio
