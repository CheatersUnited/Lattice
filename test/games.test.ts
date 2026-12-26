import { describe, expect, it } from "vitest";
import type { PublishedPack } from "../server/utils/definition";
import { buildGames, findCreator, summarize, toSlug } from "../server/utils/games";

const providers = [{ id: "patreon", name: "Patreon", page: "patreon.com/" }];

function pack(changes: Partial<PublishedPack> & { game?: string; appId?: number; executable?: string }): PublishedPack {
  return {
    id: "one",
    version: 1,
    verified: true,
    updatedAt: "2026-01-01T00:00:00Z",
    notes: "",
    creator: { id: "a", name: "Creator", donations: [{ provider: "patreon", handle: "creator" }] },
    definition: {
      game: { name: changes.game ?? "Example", executable: changes.executable ?? "example.exe", steamAppId: changes.appId },
      builds: [{ label: "1.0" }],
      cheats: [{ id: "health", name: "Health" }],
    },
    ...changes,
  };
}

describe("games", () => {
  it("creates readable addresses", () => {
    expect(toSlug("Batman™: Arkham City GOTY")).toBe("batman-arkham-city-goty");
    expect(toSlug("Assassin's Creed Élite")).toBe("assassins-creed-elite");
    expect(toSlug("原神")).toBe("game");
  });

  it("shows the verified version while an update waits", () => {
    const games = buildGames([pack({ version: 2, verified: false }), pack({ version: 1 })], providers);
    expect(games).toHaveLength(1);
    expect(games[0]!.packs.map((entry) => entry.verified)).toEqual([true]);
  });

  it("does not let an unverified pack rename a game", () => {
    const games = buildGames([pack({ id: "two", appId: 5, game: "Spam", verified: false }), pack({ appId: 5 })], providers);
    expect(games.map((game) => game.name)).toEqual(["Example"]);
    expect(games[0]!.packs).toHaveLength(2);
  });

  it("does not let an unverified game take an address", () => {
    const games = buildGames([pack({ id: "two", executable: "a.exe", verified: false }), pack({})], providers);
    expect(games.find((game) => game.verified)!.slug).toBe("example");
    expect(games.find((game) => !game.verified)!.slug).toBe("example-2");
  });

  it("only links to known donation pages", () => {
    const donations = [
      { provider: "patreon", handle: "creator" },
      { provider: "patreon", handle: "../evil" },
      { provider: "other", handle: "creator" },
    ];
    const games = buildGames([pack({ creator: { id: "a", name: "Creator", donations } })], providers);
    expect(games[0]!.packs[0]!.creator.donations).toEqual([{ name: "Patreon", address: "https://patreon.com/creator" }]);
  });

  it("describes a creator with their own cheats only", () => {
    const other = { id: "b", name: "Other", donations: [] };
    const games = buildGames([pack({ appId: 5 }), pack({ id: "two", appId: 5, creator: other, verified: false })], providers);
    expect(findCreator(games, "OTHER")!.games).toMatchObject([{ creators: ["Other"], verified: false }]);
    expect(findCreator(games, "nobody")).toBeNull();
    expect(summarize(games[0]!).creators).toEqual(["Creator"]);
  });
});
