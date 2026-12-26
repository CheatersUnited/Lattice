<script setup lang="ts">
const props = defineProps<{ label: string; active: boolean }>();
defineEmits<{ toggle: [] }>();
const button = ref<HTMLButtonElement | null>(null);

watch(
  () => props.active,
  (active) => {
    if (active && button.value) {
      burstFrom(button.value);
    }
  },
);
</script>

<template>
  <button
    ref="button"
    class="switch"
    role="switch"
    :aria-checked="active"
    :aria-label="label"
    @click="$emit('toggle')"
  >
    <span class="cell"><span class="core" /></span>
  </button>
</template>

<style scoped lang="scss">
@use "~/assets/styles/tokens" as *;

.switch {
  flex: none;
  border-radius: 8px;
  transition: filter 300ms;
}

.cell {
  position: relative;
  display: grid;
  place-items: center;
  width: 64px;
  height: 55px;
  clip-path: $hexagon;
  background: linear-gradient(140deg, #7d8c90, #3d494d);

  &::before {
    position: absolute;
    inset: 2px;
    clip-path: $hexagon;
    background: radial-gradient(circle at 50% 30%, #1a2225, #050708);
    content: "";
  }
}

.core {
  position: relative;
  width: 46px;
  height: 39.5px;
  clip-path: $hexagon;
  background: $neon;
  transform: scale(0) rotate(-60deg);
  transition: transform 380ms cubic-bezier(0.2, 1.5, 0.4, 1);
}

.switch:hover .cell {
  background: $neon;
}

.switch[aria-checked="true"] {
  filter: drop-shadow(0 0 10px rgba($green, 0.75));

  .cell {
    background: $neon;
  }

  .core {
    transform: none;
  }
}
</style>
