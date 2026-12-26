import type { Change, PendingVersion, ReviewedCheat, ReviewedEffect } from "#shared/types/catalog";
import type { CheatDefinition, Definition, Effect, Location, PublishedPack } from "./definition";

export interface SubmittedVersion {
  id: string;
  packId: string;
  number: number;
  creator: string;
  notes: string;
  createdAt: string;
  definition: Definition;
}

const behaviors: Record<string, string> = {
  freeze: "Holds",
  atLeast: "Never below",
  atMost: "Never above",
  set: "Writes once",
  add: "Adds once",
};
const emptyInstructions = /^(90\s*)+$/;

export function describeVersion(version: SubmittedVersion, published: PublishedPack[]): PendingVersion {
  const approved = published.find((pack) => pack.id === version.packId && pack.verified)?.definition.cheats ?? [];
  const { definition } = version;
  return {
    id: version.id,
    number: version.number,
    creator: version.creator,
    game: definition.game.name,
    executable: definition.game.executable,
    notes: version.notes,
    createdAt: version.createdAt,
    builds: (definition.builds ?? []).map((build) => build.label),
    removed: approved
      .filter((existing) => !definition.cheats.some((cheat) => cheat.id === existing.id))
      .map((existing) => existing.name),
    cheats: definition.cheats.map((cheat) => describeCheat(cheat, approved)),
  };
}

function describeCheat(cheat: CheatDefinition, approved: CheatDefinition[]): ReviewedCheat {
  const effects = [cheat, ...(cheat.additional ?? [])].map(describeEffect);
  return {
    name: cheat.name,
    description: cheat.description ?? "",
    category: cheat.category || "General",
    change: compare(cheat, approved),
    ownCode: effects.some((effect) => effect.ownCode),
    fixed: effects.some((effect) => effect.fixed),
    effects,
  };
}

function describeEffect(effect: Effect): ReviewedEffect {
  const location = (effect.value ?? effect.patch)!.location;
  const replacement = effect.patch?.replacement ?? "";
  return {
    name: effect.name ?? "",
    behavior: effect.value ? `${behaviors[effect.value.mode ?? ""] ?? effect.value.mode} ${effect.value.default ?? 0}` : "Changes code",
    place: describePlace(location),
    fixed: location.signature === undefined,
    original: effect.patch?.original ?? "",
    replacement,
    ownCode: replacement !== "" && !emptyInstructions.test(replacement),
  };
}

function describePlace(location: Location): string {
  const module = location.module || "Game";
  if (location.signature === undefined) {
    return `${module} + 0x${(location.offset ?? 0).toString(16).toUpperCase()}`;
  }

  return location.module ? `${module}: ${location.signature}` : location.signature;
}

function compare(cheat: CheatDefinition, approved: CheatDefinition[]): Change {
  const existing = approved.find((candidate) => candidate.id === cheat.id);
  if (!existing) {
    return "new";
  }

  return canonical(existing) === canonical(cheat) ? "same" : "changed";
}

function canonical(value: unknown): string {
  return JSON.stringify(value, (_, nested) =>
    nested && typeof nested === "object" && !Array.isArray(nested)
      ? Object.fromEntries(Object.entries(nested).sort(([left], [right]) => left.localeCompare(right)))
      : nested,
  );
}
