<script setup lang="ts">
import type { BookScene } from '@/types/learning'

defineProps<{ scene: BookScene; title?: string }>()
</script>

<template>
  <div
    class="scene"
    :style="{
      background: `linear-gradient(180deg, ${scene.sky[0]} 0%, ${scene.sky[1]} 62%, ${scene.ground} 62%, ${scene.ground} 100%)`,
    }"
  >
    <div v-if="scene.sun" class="celestial sun" aria-hidden="true">☀️</div>
    <div v-if="scene.moon" class="celestial moon" aria-hidden="true">🌙</div>
    <div v-if="scene.stars" class="stars" aria-hidden="true">
      <span style="left: 12%; top: 18%">✦</span>
      <span style="left: 28%; top: 10%">✧</span>
      <span style="left: 55%; top: 14%">✦</span>
      <span style="left: 78%; top: 20%">✧</span>
      <span style="left: 88%; top: 8%">✦</span>
    </div>
    <div v-if="scene.clouds" class="clouds" aria-hidden="true">
      <span class="cloud c1">☁️</span>
      <span class="cloud c2">☁️</span>
    </div>

    <div
      v-for="p in scene.props"
      :key="p.id"
      class="prop"
      :class="p.anim || 'none'"
      :style="{
        left: `${p.x}%`,
        top: `${p.y}%`,
        fontSize: `${p.size}px`,
        transform: `translate(-50%, -50%) rotate(${p.rotate || 0}deg)`,
        opacity: p.opacity ?? 1,
      }"
      aria-hidden="true"
    >
      {{ p.value }}
    </div>

    <div v-if="scene.caption || title" class="caption">{{ scene.caption || title }}</div>
  </div>
</template>

<style scoped>
.scene {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 11;
  border-radius: 18px;
  overflow: hidden;
  box-shadow: inset 0 -18px 40px rgba(0, 0, 0, 0.06);
}
.celestial {
  position: absolute;
  font-size: 42px;
  animation: pulse 3s ease-in-out infinite;
}
.sun {
  top: 8%;
  right: 10%;
}
.moon {
  top: 10%;
  right: 12%;
}
.stars span {
  position: absolute;
  color: #ffe9a8;
  font-size: 18px;
  animation: pulse 2.4s ease-in-out infinite;
}
.cloud {
  position: absolute;
  font-size: 42px;
  opacity: 0.85;
  animation: float 6s ease-in-out infinite;
}
.c1 {
  left: 8%;
  top: 12%;
}
.c2 {
  right: 18%;
  top: 18%;
  animation-delay: 1.2s;
  font-size: 36px;
}
.prop {
  position: absolute;
  line-height: 1;
  filter: drop-shadow(0 6px 10px rgba(20, 40, 80, 0.12));
  will-change: transform;
}
.prop.float {
  animation: float 3.2s ease-in-out infinite;
}
.prop.bounce {
  animation: bounce 1.6s ease-in-out infinite;
}
.prop.sway {
  animation: sway 2.8s ease-in-out infinite;
  transform-origin: center bottom;
}
.prop.pulse {
  animation: pulse 2s ease-in-out infinite;
}
.prop.wiggle {
  animation: wiggle 1.2s ease-in-out infinite;
}
.prop.none {
  animation: none;
}
.caption {
  position: absolute;
  left: 12px;
  bottom: 10px;
  background: rgba(255, 255, 255, 0.82);
  border-radius: 12px;
  padding: 6px 10px;
  font-size: 12px;
  font-weight: 750;
  color: #35507a;
}
@keyframes float {
  0%,
  100% {
    transform: translate(-50%, -50%) translateY(0);
  }
  50% {
    transform: translate(-50%, -50%) translateY(-10px);
  }
}
@keyframes bounce {
  0%,
  100% {
    transform: translate(-50%, -50%) translateY(0) scale(1);
  }
  50% {
    transform: translate(-50%, -50%) translateY(-14px) scale(1.04);
  }
}
@keyframes sway {
  0%,
  100% {
    transform: translate(-50%, -50%) rotate(-4deg);
  }
  50% {
    transform: translate(-50%, -50%) rotate(4deg);
  }
}
@keyframes pulse {
  0%,
  100% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 1;
  }
  50% {
    transform: translate(-50%, -50%) scale(1.08);
    opacity: 0.9;
  }
}
@keyframes wiggle {
  0%,
  100% {
    transform: translate(-50%, -50%) rotate(-3deg);
  }
  50% {
    transform: translate(-50%, -50%) rotate(3deg);
  }
}
</style>
