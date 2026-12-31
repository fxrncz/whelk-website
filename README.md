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
- `downloads`: the installers. Put a new one in `public/downloads` and change its name here; its size and checksum on the page follow by themselves (`lib/installers.ts`), after a restart in development. While one is `null`, its page cannot be built, so remove that page and tab as well.
- `version`: keep in step with `../dynamic-island/src-tauri/tauri.conf.json`.

## The songs

The site plays official 30-second previews, streamed from Apple Music and Deezer. Do not put the recordings themselves in this folder: hosting them needs a licence. Keep the link to the full song next to the player, as the shops ask for it. Deezer only allows non-commercial use.

To change a song, look it up at `https://itunes.apple.com/search?entity=song&term=…` and copy `previewUrl`, `artworkUrl100` (with `400x400bb.webp` at the end) and `trackViewUrl` to `lib/island/tracks.ts`. If Apple does not have it, use `https://api.deezer.com/search?q=…` and set `preview` to `/preview/<id>`: Deezer's links expire, so `app/preview/[id]/route.ts` gets a fresh one each time. This needs a server, so the site cannot be exported as static files. The colours of the first song are also in `app/globals.css`.

## Where things are

- `app/page.tsx`: the page and its text
- `app/globals.css`: colours, type and everything that moves while scrolling. The page is painted with the colours of the song: use `tone-light`, `tone-vivid`, `tone-deep` or `tone-night`, with `sheet` for a section that slides over the one before
- `components/island.tsx`: the live demo. `lib/island/` holds the app's own shapes and springs; if those change in the app, copy them here
- `lib/island/tracks.ts`: the songs, with their covers, colours and links. See below
- `lib/island/sound.ts`: plays them and listens along. The bars, the headline (`components/hero.tsx`) and the wallpaper move with what it hears
- `components/scroll-motion.tsx`: decides when things move, by class name. The movement itself is CSS
- `components/scenes.tsx`: the small scenes under "What it does". `components/jump.tsx`: the one that acts out every change of song
- `components/systems.tsx`: the switch between macOS and Windows, CSS only
- `components/intro.tsx`: the opening animation, CSS only. Its two times, `--intro` and `--landed`, are in `app/globals.css`, and the rest of the page follows them
- `lib/quality.ts`: `data-lite` for slow devices, which turns off the blur behind glass. The shell also lowers its own resolution, and in the end holds still
- `components/shell.tsx`: the wallpaper, one fragment shader. Follows the song on the island through `lib/island/now-playing.ts`
- `components/glass-nav.tsx`: the glass navigation. At the end of the page (`data-end`) it folds into a circle. To add an item, extend `ITEMS` and give its section an `id` and `data-section`; dark sections need `data-tone="dark"`
- `components/hero.tsx`: the hero's button and clock
- `app/icon.svg`, `app/favicon.ico`, `app/apple-icon.png`, `components/whelk-icon.tsx`: the app's icon, from `../dynamic-island/src-tauri/icons`. If it changes there, copy it again
- `app/download/`: one page per system, with the tabs and the wallpaper in the shared layout. `/download` sends visitors to their own system (`next.config.ts`)
- `components/download-page.tsx`, `components/download-scenes.tsx`: the parts of those pages, and the drawn steps. `public/download/` holds pictures of the app itself, taken from its browser demo (`pnpm dev` in `../dynamic-island`); take them again when its design changes
- `components/ui/`: shadcn components. Add more with `npx shadcn@latest add <name>`
- `.claude/skills/`: motion and design skills copied from the portfolio
