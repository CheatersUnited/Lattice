<script setup lang="ts">
import type { GameSummary } from "#shared/types/catalog";

defineProps<{ games: GameSummary[] }>();
</script>

<template>
  <ul class="grid">
    <li v-for="game in games" :key="game.slug"><GameCover :game="game" /></li>
  </ul>
</template>

<style scoped lang="scss">
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(190px, 42vw), 1fr));
  gap: 30px 22px;
}
</style>
