import { expect, it } from "vitest";
import type { CheatDefinition } from "../server/utils/definition";
import { describeVersion } from "../server/utils/review";

const location = { signature: "8B 0D ?? ??" };

function patch(id: string, replacement: string): CheatDefinition {
  return { id, name: id, patch: { location, original: "29 41", replacement } };
}

it("compares a version with the verified one", () => {
  const game = { name: "Example", executable: "example.exe" };
  const approved = {
    id: "pack",
    version: 1,
    verified: true,
    updatedAt: null,
    notes: "",
    creator: { id: "a", name: "Creator", donations: [] },
    definition: { game, cheats: [patch("same", "90 90"), patch("changed", "90 90"), patch("gone", "90 90")] },
  };
  const reordered = { name: "same", patch: { replacement: "90 90", original: "29 41", location }, id: "same" };
  const described = describeVersion(
    {
      id: "version",
      packId: "pack",
      number: 2,
      creator: "Creator",
      notes: "",
      createdAt: "",
      definition: { game, cheats: [reordered, patch("changed", "EB 10"), patch("added", "90 90")] },
    },
    [approved],
  );
  expect(described.cheats.map((cheat) => cheat.change)).toEqual(["same", "changed", "new"]);
  expect(described.cheats.map((cheat) => cheat.ownCode)).toEqual([false, true, false]);
  expect(described.removed).toEqual(["gone"]);
});

it("describes places without a signature", () => {
  const cheat = { id: "ammo", name: "Ammo", value: { location: { module: "engine.dll", sha256: "ab", offset: 4660 } } };
  const game = { name: "Example", executable: "example.exe" };
  const version = { id: "", packId: "", number: 1, creator: "", notes: "", createdAt: "", definition: { game, cheats: [cheat] } };
  expect(describeVersion(version, []).cheats[0]).toMatchObject({ fixed: true, effects: [{ place: "engine.dll + 0x1234" }] });
});

it("shows moderators every place a cheat changes", () => {
  const hidden = { name: "Armor", patch: { location, original: "29 41", replacement: "EB 10" } };
  const cheat = { id: "health", name: "Health", value: { location, mode: "atLeast", default: 50 }, additional: [hidden] };
  const definition = { game: { name: "Example", executable: "example.exe" }, cheats: [cheat] };
  const version = { id: "", packId: "", number: 1, creator: "", notes: "", createdAt: "", definition };
  const described = describeVersion(version, []).cheats[0]!;
  expect(described.ownCode).toBe(true);
  expect(described.effects.map((effect) => [effect.name, effect.behavior, effect.replacement])).toEqual([
    ["Health", "Never below 50", ""],
    ["Armor", "Changes code", "EB 10"],
  ]);
});
