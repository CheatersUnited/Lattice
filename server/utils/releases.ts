import type { Download, Release } from "#shared/types/catalog";

export interface PublishedRelease {
  tag_name: string;
  published_at: string;
  assets: { name: string; browser_download_url: string; size: number }[];
}

const kinds: { system: Download["system"]; label: string; pattern: RegExp }[] = [
  { system: "Windows", label: "Download setup", pattern: /windows.*setup\.exe$/i },
  { system: "Windows", label: "Without installation", pattern: /windows.*\.zip$/i },
  { system: "Linux", label: "Ubuntu and Debian", pattern: /\.deb$/i },
  { system: "Linux", label: "Fedora", pattern: /\.rpm$/i },
  { system: "Linux", label: "Arch Linux", pattern: /\.pkg\.tar\.zst$/i },
  { system: "Linux", label: "Other Linux systems", pattern: /linux.*\.tar\.gz$/i },
];

export function describeRelease(release: PublishedRelease): Release {
  const downloads = kinds.flatMap(({ system, label, pattern }) =>
    release.assets
      .filter((asset) => pattern.test(asset.name))
      .map((asset) => ({ system, label, name: asset.name, address: asset.browser_download_url, size: asset.size })),
  );
  return { version: release.tag_name.replace(/^v/, ""), publishedAt: release.published_at, downloads };
}
