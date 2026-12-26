<script setup lang="ts">
import type { Release } from "#shared/types/catalog";

defineProps<{ release: Release | null }>();
</script>

<template>
  <div v-if="release && release.downloads.length > 0">
    <ul class="downloads">
      <li v-for="download in release.downloads" :key="download.address">
        <a class="primary" :href="download.address">Download for {{ download.system }}</a>
        <span class="muted">{{ download.name }}, {{ formatSize(download.size) }}</span>
      </li>
    </ul>
    <p class="muted">Version {{ release.version }}, released on {{ formatDate(release.publishedAt) }}</p>
  </div>
  <div v-else>
    <p>There is no finished version to download yet. You can follow the development on GitHub or build Hexolium from its source code.</p>
    <p class="source"><a class="primary" href="https://github.com/CheatersUnited/Hexolium">Hexolium on GitHub</a></p>
  </div>
</template>

<style scoped lang="scss">
.downloads {
  display: grid;
  gap: 14px;
  margin-bottom: 18px;

  li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 18px;
  }
}

.source {
  margin-top: 20px;
}
</style>
