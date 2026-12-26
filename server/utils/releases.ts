import type { Download, Release } from "#shared/types/catalog";

export interface PublishedRelease {
  tag_name: string;
  published_at: string;
  assets: { name: string; browser_download_url: string; size: number }[];
}

const systems: { system: Download["system"]; pattern: RegExp }[] = [
  { system: "Windows", pattern: /windows|\.(exe|msi)$/i },
  { system: "Linux", pattern: /linux|\.(appimage|deb|rpm|flatpak)$/i },
];

const ignoredFiles = /\.(sha256|sig|asc|txt|json)$/i;

export function describeRelease(release: PublishedRelease): Release {
  const downloads = release.assets.flatMap((asset) => {
    const match = systems.find((candidate) => candidate.pattern.test(asset.name));
    return match && !ignoredFiles.test(asset.name)
      ? [{ system: match.system, name: asset.name, address: asset.browser_download_url, size: asset.size }]
      : [];
  });
  return { version: release.tag_name.replace(/^v/, ""), publishedAt: release.published_at, downloads };
}
