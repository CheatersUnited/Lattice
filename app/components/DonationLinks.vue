<script setup lang="ts">
import type { Creator } from "#shared/types/catalog";

defineProps<{ creator: Creator }>();
</script>

<template>
  <p v-if="creator.donations.length > 0" class="donations">
    <span>Support {{ creator.name }}:</span>
    <a v-for="donation in creator.donations" :key="donation.address" :href="donation.address" rel="noopener nofollow" target="_blank">{{ donation.name }}</a>
  </p>
</template>

<style scoped lang="scss">
.donations {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
}
</style>
