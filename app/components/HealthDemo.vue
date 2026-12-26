<script setup lang="ts">
const maximumHealth = 100;
const hitInterval = 1500;
const activeEnergy = 1.35;

const health = ref(maximumHealth);
const active = ref(false);
const struck = ref(false);
const energy = useEnergy();
let timer: ReturnType<typeof setInterval> | undefined;

const notice = computed(() => {
  if (active.value) {
    return "The enemies keep hitting. Your health stays at 100.";
  }

  return health.value === 0 ? "You died. Back to the last checkpoint." : "You are taking damage. Switch the cheat on.";
});

function hit() {
  struck.value = !struck.value;
  if (active.value) {
    health.value = maximumHealth;
  } else {
    health.value = health.value === 0 ? maximumHealth : Math.max(0, health.value - 9 - Math.floor(Math.random() * 14));
  }
}

function toggle() {
  active.value = !active.value;
  energy.value = active.value ? activeEnergy : restingEnergy;
  if (active.value) {
    health.value = maximumHealth;
  }
}

onMounted(() => {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still) {
    health.value = 34;
  } else {
    timer = setInterval(hit, hitInterval);
  }
});
onUnmounted(() => {
  clearInterval(timer);
  energy.value = restingEnergy;
});
</script>

<template>
  <section class="demo" :class="{ active }" aria-label="Try a cheat">
    <div class="health" role="img" :aria-label="active ? 'Health stays at 100' : 'Health is dropping'">
      <div class="track">
        <div class="lost" :style="{ transform: `scaleX(${health / maximumHealth})` }" />
        <div class="left" :style="{ transform: `scaleX(${health / maximumHealth})` }" />
        <div :key="String(struck)" class="strike" />
      </div>
      <span class="number">{{ health }}</span>
    </div>
    <div class="frame">
      <div class="row">
        <HexSwitch label="Infinite health" :active="active" @toggle="toggle" />
        <div>
          <h2>Infinite health</h2>
          <p>{{ notice }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use "~/assets/styles/tokens" as *;

.health {
  display: flex;
  align-items: center;
  gap: 22px;
}

.track {
  position: relative;
  flex: 1;
  height: clamp(34px, 6vw, 58px);
  overflow: hidden;
  background: rgba(#000, 0.72);
  clip-path: polygon(18px 0, 100% 0, calc(100% - 18px) 100%, 0 100%);
}

.lost,
.left {
  position: absolute;
  inset: 0;
  transform-origin: left;
}

.lost {
  background: $warning;
  transition: transform 700ms 350ms;
}

.left {
  background: linear-gradient(100deg, #4b5a5f, #a9b9bc);
  transition: transform 120ms;
}

.active .left {
  background: $neon;
}

.active .lost {
  background: transparent;
}

.strike {
  position: absolute;
  inset: 0;
  background: #fff;
  opacity: 0;
  animation: strike 320ms;
}

@keyframes strike {
  from {
    opacity: 0.75;
  }
}

.number {
  width: 3ch;
  font-size: clamp(34px, 6vw, 62px);
  font-stretch: 125%;
  font-variant-numeric: tabular-nums;
  font-weight: 820;
  line-height: 1;
  text-align: right;
}

.frame {
  @include chamfer(16px);

  margin-top: 18px;
  padding: 2px;
  background: linear-gradient(120deg, #4a5a60, $line 40%, #1a2124);
}

.active .frame {
  background: $neon-orbit;
  animation: orbit 5s linear infinite;
}

.row {
  @include chamfer(15px);
  @include carbon-weave;

  display: flex;
  align-items: center;
  gap: 22px;
  padding: 18px 24px;

  h2 {
    font-size: 21px;
    font-stretch: 110%;
    font-weight: 720;
  }

  p {
    color: $muted;
  }
}
</style>
