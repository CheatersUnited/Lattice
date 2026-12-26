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

it("sorts release files by system", () => {
  const names = ["hexolium-windows.zip", "hexolium-linux.tar.gz", "hexolium-linux.tar.gz.sha256", "source.zip"];
  const release = describeRelease({
    tag_name: "v0.1.0",
    published_at: "",
    assets: names.map((name) => ({ name, browser_download_url: name, size: 1 })),
  });
  expect(release.version).toBe("0.1.0");
  expect(release.downloads.map((download) => [download.system, download.name])).toEqual([
    ["Windows", names[0]],
    ["Linux", names[1]],
  ]);
});
