export interface Cheat {
  name: string;
  description: string;
  category: string;
}

export interface Donation {
  name: string;
  address: string;
}

export interface Creator {
  name: string;
  donations: Donation[];
}

export interface Pack {
  id: string;
  creator: Creator;
  included: boolean;
  linuxOnly: boolean;
  verified: boolean;
  updatedAt: string | null;
  notes: string;
  builds: string[];
  cheats: Cheat[];
}

export interface Game {
  slug: string;
  name: string;
  appId: number;
  executable: string;
  artwork: string | null;
  verified: boolean;
  packs: Pack[];
}

export interface GameSummary {
  slug: string;
  name: string;
  artwork: string | null;
  verified: boolean;
  cheatCount: number;
  creators: string[];
  updatedAt: string | null;
}

export interface GameList {
  complete: boolean;
  games: GameSummary[];
}

export interface CreatorProfile {
  creator: Creator;
  games: GameSummary[];
}

export interface Download {
  system: "Windows" | "Linux";
  label: string;
  name: string;
  address: string;
  size: number;
}

export interface Release {
  version: string;
  publishedAt: string;
  downloads: Download[];
}

export interface Account {
  name: string;
  moderator: boolean;
}

export type Change = "new" | "changed" | "same";

export interface ReviewedCheat extends Cheat {
  change: Change;
  ownCode: boolean;
  fixed: boolean;
  effects: ReviewedEffect[];
}

export interface ReviewedEffect {
  name: string;
  behavior: string;
  place: string;
  fixed: boolean;
  original: string;
  replacement: string;
  ownCode: boolean;
}

export interface PendingVersion {
  id: string;
  number: number;
  creator: string;
  game: string;
  executable: string;
  notes: string;
  createdAt: string;
  builds: string[];
  removed: string[];
  cheats: ReviewedCheat[];
}
