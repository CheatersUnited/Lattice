<script setup lang="ts">
import type { CreatorProfile } from "#shared/types/catalog";

const route = useRoute();
const { data, error } = await useFetch<CreatorProfile>(() => `/api/creators/${encodeURIComponent(String(route.params.name))}`);
if (error.value) {
  throw createError({ statusCode: error.value.statusCode, fatal: true });
}

const profile = computed(() => data.value!);
useSeoMeta({
  title: () => `Cheats by ${profile.value.creator.name}`,
  robots: () => (profile.value.games.some((game) => game.verified) ? "index, follow" : "noindex"),
  ogTitle: () => `Free cheats by ${profile.value.creator.name}`,
  description: () => `Games with free cheats by ${profile.value.creator.name} for Hexolium.`,
});
</script>

<template>
  <div class="page creator">
    <h1>{{ profile.creator.name }}</h1>
    <p>Makes cheats for {{ profile.games.length === 1 ? "1 game" : `${profile.games.length} games` }}.</p>
    <DonationLinks :creator="profile.creator" />
    <GameGrid class="games" :games="profile.games" />
  </div>
</template>

<style scoped lang="scss">
.creator {
  padding-top: clamp(36px, 6vw, 64px);
  text-shadow: 0 1px 14px #000;

  h1 {
    margin-bottom: 14px;
  }
}

.games {
  margin-top: 40px;
}
</style>
