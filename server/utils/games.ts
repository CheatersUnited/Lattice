import type { Creator, CreatorProfile, Donation, Game, GameSummary, Pack } from "#shared/types/catalog";
import type { DonationProvider, PublishedPack } from "./definition";

export const includedCreator = "CheatersUnited";

const handlePattern = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/;

export function toSlug(name: string): string {
  return (
    name
      .replace(/['’™®©]/g, "")
      .normalize("NFKD")
      .toLowerCase()
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "game"
  );
}

export function buildGames(published: PublishedPack[], providers: DonationProvider[]): Game[] {
  const groups = new Map<string, PublishedPack[]>();
  for (const pack of withoutReplaced(published)) {
    const { steamAppId, executable } = pack.definition.game;
    const key = steamAppId ? `steam:${steamAppId}` : executable.toLowerCase();
    groups.set(key, [...(groups.get(key) ?? []), pack]);
  }

  const taken = new Set<string>();
  const games = [...groups.values()]
    .map((packs) => packs.sort(comparePacks))
    .sort((left, right) => Number(right[0]!.verified) - Number(left[0]!.verified))
    .map((packs) => createGame(packs, providers, taken));
  return games.sort((left, right) => left.name.localeCompare(right.name, "en"));
}

export function summarize(game: Game): GameSummary {
  const packs = game.verified ? game.packs.filter((pack) => pack.verified) : game.packs;
  const dates = packs.map((pack) => pack.updatedAt).filter((date) => date !== null);
  return {
    slug: game.slug,
    name: game.name,
    artwork: game.artwork,
    verified: game.verified,
    cheatCount: Math.max(...packs.map((pack) => pack.cheats.length)),
    creators: [...new Set(packs.map((pack) => pack.creator.name))],
    updatedAt: dates.sort().at(-1) ?? null,
  };
}

export function findCreator(games: Game[], name: string): CreatorProfile | null {
  const isWanted = (pack: Pack) => pack.creator.name.toLowerCase() === name.toLowerCase();
  const own = games.filter((game) => game.packs.some(isWanted));
  const creator: Creator | undefined = own[0]?.packs.find(isWanted)?.creator;
  if (!creator) {
    return null;
  }

  const summaries = own.map((game) => {
    const packs = game.packs.filter(isWanted);
    return summarize({ ...game, packs, verified: packs.some((pack) => pack.verified) });
  });
  return { creator, games: summaries };
}

function withoutReplaced(published: PublishedPack[]): PublishedPack[] {
  const chosen = new Map<string, PublishedPack>();
  for (const pack of published) {
    const existing = chosen.get(pack.id);
    const isBetter =
      !existing ||
      (pack.verified && !existing.verified) ||
      (pack.verified === existing.verified && pack.version > existing.version);
    if (isBetter) {
      chosen.set(pack.id, pack);
    }
  }

  return [...chosen.values()];
}

function comparePacks(left: PublishedPack, right: PublishedPack): number {
  return Number(right.verified) - Number(left.verified) || (right.updatedAt ?? "").localeCompare(left.updatedAt ?? "");
}

function createGame(packs: PublishedPack[], providers: DonationProvider[], taken: Set<string>): Game {
  const { name, executable, steamAppId } = packs[0]!.definition.game;
  const base = toSlug(name);
  let slug = base;
  for (let number = 2; taken.has(slug); number++) {
    slug = `${base}-${number}`;
  }

  taken.add(slug);
  return {
    slug,
    name,
    executable,
    appId: steamAppId ?? 0,
    artwork: steamAppId ? `/artwork/${steamAppId}` : null,
    verified: packs.some((pack) => pack.verified),
    packs: packs.map((pack) => createPack(pack, providers)),
  };
}

function createPack(pack: PublishedPack, providers: DonationProvider[]): Pack {
  return {
    id: pack.id,
    creator: { name: pack.creator.name, donations: createDonations(pack, providers) },
    included: pack.id.startsWith("included:"),
    linuxOnly: !pack.definition.game.executable.toLowerCase().endsWith(".exe"),
    verified: pack.verified,
    updatedAt: pack.updatedAt,
    notes: pack.notes,
    builds: (pack.definition.builds ?? []).map((build) => build.label),
    cheats: pack.definition.cheats.map((cheat) => ({
      name: cheat.name,
      description: cheat.description ?? "",
      category: cheat.category || "General",
    })),
  };
}

function createDonations(pack: PublishedPack, providers: DonationProvider[]): Donation[] {
  return pack.creator.donations.flatMap((link) => {
    const provider = providers.find((candidate) => candidate.id === link.provider);
    return provider && handlePattern.test(link.handle)
      ? [{ name: provider.name, address: `https://${provider.page}${link.handle}` }]
      : [];
  });
}
