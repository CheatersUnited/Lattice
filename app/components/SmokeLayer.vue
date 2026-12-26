<script setup lang="ts">
const energy = useEnergy();
const canvas = ref<HTMLCanvasElement | null>(null);
let smoke: Smoke | null = null;

function burst(event: Event) {
  const { x, y } = (event as CustomEvent<{ x: number; y: number }>).detail;
  smoke?.burst(x, y);
}

function rest() {
  smoke?.setResting(document.hidden);
}

onMounted(() => {
  smoke = createSmoke(canvas.value!);
  smoke?.setEnergy(energy.value);
  window.addEventListener(burstEvent, burst);
  document.addEventListener("visibilitychange", rest);
});
onUnmounted(() => {
  window.removeEventListener(burstEvent, burst);
  document.removeEventListener("visibilitychange", rest);
  smoke?.dispose();
});
watch(energy, (next) => smoke?.setEnergy(next));
</script>

<template>
  <canvas ref="canvas" class="smoke" aria-hidden="true" />
</template>

<style scoped lang="scss">
.smoke {
  position: fixed;
  z-index: -1;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
</style>
