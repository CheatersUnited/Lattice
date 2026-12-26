<script setup lang="ts">
const gradient = useId();
</script>

<template>
  <span class="verified" title="Checked by a Hexolium moderator">
    <svg viewBox="0 0 24 24" width="20" height="20" role="img" aria-label="Verified">
      <defs>
        <linearGradient :id="gradient" x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stop-color="#a4f600" />
          <stop offset="0.5" stop-color="#0df58a" />
          <stop offset="1" stop-color="#00e8ff" />
        </linearGradient>
      </defs>
      <path :fill="`url(#${gradient})`" d="M7 3.3h10l5 8.7-5 8.7H7L2 12z" />
      <path class="check" d="m8 12.2 2.8 2.8L16 9.5" />
    </svg>
  </span>
</template>

<style scoped lang="scss">
.verified {
  display: inline-grid;
  flex: none;
}

.check {
  fill: none;
  stroke: #02110b;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 2.4;
}
</style>
