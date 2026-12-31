# di-website

The download page for Whelk, the app in `../dynamic-island`.

```sh
npm run dev      # http://localhost:3000
npm run build && npm start
npm run lint
```

Built with Next.js 16, Tailwind CSS 4, shadcn/ui (Radix), GSAP and Lenis. The wallpaper is plain WebGL.

## Naming and releasing

Edit [`lib/site.ts`](lib/site.ts):

- `name`: the app's name.
- `url`: the subdomain, for link previews.
- `downloads`: links to the installers. While both are `null`, the page says the app is not out yet.
- `version`: keep in step with `../dynamic-island/src-tauri/tauri.conf.json`.

The app's repository is private, so links to its GitHub releases will not work for visitors. Host the installers somewhere public.

## Where things are

- `app/page.tsx`: the page and its text
- `app/globals.css`: colours, type and the opening animation
- `components/island.tsx`: the live demo. `lib/island/` holds the app's own shapes and springs; if those change in the app, copy them here
- `components/scroll-motion.tsx`: smooth scrolling and reveals, driven by class names
- `components/shell.tsx`: the wallpaper, one fragment shader. Follows the song on the demo island through `lib/island/now-playing.ts`
- `components/glass-nav.tsx`: the glass navigation. To add an item, extend `ITEMS` and give its section an `id` and `data-section`; dark sections need `data-tone="dark"`
- `components/hero.tsx`: the hero's button and clock
- `components/ui/`: shadcn components. Add more with `npx shadcn@latest add <name>`
- `.claude/skills/`: motion and design skills copied from the portfolio
