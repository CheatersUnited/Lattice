<script setup lang="ts">
import type { Release } from "#shared/types/catalog";

const props = defineProps<{ release: Release | null }>();

const systems = computed(() =>
  (["Windows", "Linux"] as const)
    .map((name) => ({ name, downloads: (props.release?.downloads ?? []).filter((download) => download.system === name) }))
    .filter((system) => system.downloads.length > 0),
);
</script>

<template>
  <div v-if="release && systems.length > 0">
    <div class="systems">
      <section v-for="system in systems" :key="system.name">
        <h3>{{ system.name }}</h3>
        <ul>
          <li v-for="(download, index) in system.downloads" :key="download.address">
            <a :class="{ primary: system.name === 'Windows' && index === 0 }" :href="download.address">{{ download.label }}</a>
            <span class="muted">{{ formatSize(download.size) }}</span>
          </li>
        </ul>
      </section>
    </div>
    <p class="muted">Version {{ release.version }}, released on {{ formatDate(release.publishedAt) }}</p>
  </div>
  <div v-else>
    <p>There is no finished version to download yet. You can follow the development on GitHub or build Hexolium from its source code.</p>
    <p class="source"><a class="primary" href="https://github.com/CheatersUnited/Hexolium">Hexolium on GitHub</a></p>
  </div>
</template>

<style scoped lang="scss">
.systems {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr));
  gap: 28px 48px;
  margin: 22px 0;
}

ul {
  display: grid;
  gap: 12px;
  margin-top: 12px;
}

li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 14px;
}

.source {
  margin-top: 20px;
}
</style>
