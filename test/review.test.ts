import { expect, it } from "vitest";
import type { CheatDefinition } from "../server/utils/definition";
import { describeRelease } from "../server/utils/releases";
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

it("sorts release files by system", () => {
  const names = ["checksums.txt", "x.pkg.tar.zst", "x.deb", "x.rpm", "x-linux-amd64.tar.gz", "manifest.json", "x-windows-amd64.zip", "x-windows-amd64-setup.exe"];
  const release = describeRelease({
    tag_name: "v0.1.0",
    published_at: "",
    assets: names.map((name) => ({ name, browser_download_url: name, size: 1 })),
  });
  expect(release.version).toBe("0.1.0");
  expect(release.downloads.map((download) => [download.system, download.name])).toEqual([
    ["Windows", "x-windows-amd64-setup.exe"],
    ["Windows", "x-windows-amd64.zip"],
    ["Linux", "x.deb"],
    ["Linux", "x.rpm"],
    ["Linux", "x.pkg.tar.zst"],
    ["Linux", "x-linux-amd64.tar.gz"],
  ]);
});
