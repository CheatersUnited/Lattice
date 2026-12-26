import type { Game } from "#shared/types/catalog";
import { summarize } from "./games";

interface Page {
  path: string;
  updatedAt?: string | null;
}

const escapes: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };

export function createSitemap(siteUrl: string, games: Game[]): string {
  const verified = games.filter((game) => game.verified);
  const creators = new Set(verified.flatMap((game) => game.packs.filter((pack) => pack.verified).map((pack) => pack.creator.name)));
  const pages: Page[] = [
    { path: "/" },
    { path: "/games" },
    ...verified.map((game) => ({ path: `/games/${game.slug}`, updatedAt: summarize(game).updatedAt })),
    ...[...creators].map((name) => ({ path: `/creators/${encodeURIComponent(name)}` })),
  ];
  const entries = pages.map(({ path, updatedAt }) => {
    const changed = updatedAt ? `<lastmod>${escape(updatedAt)}</lastmod>` : "";
    return `<url><loc>${escape(siteUrl + path)}</loc>${changed}</url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join("\n")}\n</urlset>\n`;
}

function escape(text: string): string {
  return text.replace(/[&<>"']/g, (character) => escapes[character]!);
}
