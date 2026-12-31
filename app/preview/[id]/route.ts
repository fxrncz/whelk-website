import { TRACKS } from "@/lib/island/tracks";

/*
 * Deezer's links to a preview stop working after some 15 minutes, so this one looks up a fresh one
 * and sends the browser there. Only for the songs on the page.
 */
const ALLOWED = new Set(TRACKS.flatMap(({ preview }) => preview.match(/^\/preview\/(\d+)$/)?.[1] ?? []));
const KEEP_MS = 5 * 60_000;
const known = new Map<string, { url: string; until: number }>();

async function lookUp(id: string) {
  const kept = known.get(id);
  if (kept && kept.until > Date.now()) return kept.url;
  const response = await fetch(`https://api.deezer.com/track/${id}`, { cache: "no-store", signal: AbortSignal.timeout(6000) });
  const { preview } = (await response.json()) as { preview?: string };
  if (!preview || !new URL(preview).hostname.endsWith(".dzcdn.net")) throw new Error(`No preview for ${id}`);
  known.set(id, { url: preview, until: Date.now() + KEEP_MS });
  return preview;
}

export async function GET(_: Request, { params }: RouteContext<"/preview/[id]">) {
  const { id } = await params;
  if (!ALLOWED.has(id)) return new Response(null, { status: 404 });
  try {
    return new Response(null, { status: 307, headers: { location: await lookUp(id), "cache-control": "no-store" } });
  } catch {
    return new Response(null, { status: 502, headers: { "cache-control": "no-store" } });
  }
}
