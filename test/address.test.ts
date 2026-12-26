import { expect, it } from "vitest";
import type { PublishedPack } from "../server/utils/definition";
import { preferredAddress } from "../server/utils/address";
import { buildGames } from "../server/utils/games";
import { createSitemap } from "../server/utils/sitemap";

const site = "https://example.com";

it("uses one address for every page", () => {
  expect(preferredAddress(site, "example.com", "/games?search=a/")).toBeNull();
  expect(preferredAddress(site, "example.com", "/")).toBeNull();
  expect(preferredAddress(site, "example.com", "/games/?search=a")).toBe("https://example.com/games?search=a");
  expect(preferredAddress(site, "www.example.com", "/games")).toBe("https://example.com/games");
  expect(preferredAddress(site, "example.com", "//evil.test/")).toBe("https://example.com/evil.test");
});

it("only lists verified pages in the sitemap", () => {
  const pack = (id: string, name: string, verified: boolean): PublishedPack => ({
    id,
    version: 1,
    verified,
    updatedAt: "2026-01-01T00:00:00Z",
    notes: "",
    creator: { id, name: `${name} & Co`, donations: [] },
    definition: { game: { name, executable: `${name}.exe` }, cheats: [{ id: "health", name: "Health" }] },
  });
  const sitemap = createSitemap(site, buildGames([pack("one", "Known", true), pack("two", "Unknown", false)], []));
  expect(sitemap).toContain("<loc>https://example.com/games/known</loc><lastmod>2026-01-01T00:00:00Z</lastmod>");
  expect(sitemap).toContain("<loc>https://example.com/creators/Known%20%26%20Co</loc>");
  expect(sitemap).not.toContain("nknown");
});
