/**
 * What the player plays: official 30-second previews, streamed from the shops that publish them. The
 * recordings are not ours to host, so each one is shown with a link to the full song.
 */
export interface Track {
  title: string;
  artist: string;
  cover: string;
  preview: string;
  store: { name: string; url: string };
  /** Taken from the cover. Black text has to be readable on `from`. */
  from: string;
  to: string;
  accent: string;
}

/** Length of a preview, until the file itself says so. */
export const PREVIEW_MS = 30_000;

/** The first one is what a visit opens with: its colours are also in app/globals.css. */
export const TRACKS: Track[] = [
  {
    title: "Vapor",
    artist: "5 Seconds of Summer",
    cover: "https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/ab/c6/ea/abc6ea4b-b4c9-f19f-3950-dd305b7a7153/15UMGIM42291.rgb.jpg/400x400bb.webp",
    preview: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/91/1d/0a/911d0aee-7f8c-e00f-327e-94e9704d7bb3/mzaf_5603069853238287432.plus.aac.p.m4a",
    store: { name: "Apple Music", url: "https://music.apple.com/us/album/vapor/1440832184?i=1440832828" },
    from: "#f7cf2f",
    to: "#45414a",
    accent: "#ffe27a",
  },
  {
    title: "Back & Forth",
    artist: "E.ul",
    cover: "https://cdn-images.dzcdn.net/images/cover/4efce58f182fce6b6e2c78ce6ae701ec/400x400-000000-80-0-0.jpg",
    preview: "/preview/2820138382",
    store: { name: "Deezer", url: "https://www.deezer.com/track/2820138382" },
    from: "#93cf4b",
    to: "#1f6b34",
    accent: "#ff8f7d",
  },
  {
    title: "hiccup",
    artist: "Valley",
    cover: "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/a4/a8/60/a4a860cd-cc2c-6203-09a2-bfe6715a57ad/20UM1IM07577.rgb.jpg/400x400bb.webp",
    preview: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/fb/f2/f8/fbf2f874-f35d-52a3-0ff2-6174a08976b9/mzaf_8128945516387640812.plus.aac.p.m4a",
    store: { name: "Apple Music", url: "https://music.apple.com/us/album/hiccup/1542861315?i=1542861486" },
    from: "#8fcdf0",
    to: "#24508f",
    accent: "#a9dcf7",
  },
];

/** The cover, with its colours until it has loaded. */
export const coverOf = ({ cover, from, to }: Track) => `url("${cover}") center / cover, linear-gradient(135deg, ${from}, ${to})`;
