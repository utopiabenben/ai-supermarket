<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import PlayIcon from '@/components/PlayIcon.vue'
import { speakEnglish, warmUpTts } from '@/utils/tts'

const props = withDefaults(
  defineProps<{
    /** 可选文案；默认「播放」 */
    label?: string
    textHint: string
    /** 儿童跟读默认略慢；可传入 0.8–1.0 */
    rate?: number
    /** primary=主按钮 secondary=描边 */
    variant?: 'primary' | 'secondary'
  }>(),
  {
    label: '播放',
    rate: 0.88,
    variant: 'primary',
  },
)

const playing = ref(false)
let cancelSpeak: (() => void) | null = null

onMounted(() => warmUpTts())
onUnmounted(() => {
  cancelSpeak?.()
  cancelSpeak = null
})

function play() {
  cancelSpeak?.()
  playing.value = true
  cancelSpeak = speakEnglish(props.textHint, {
    rate: props.rate,
    onEnd: () => {
      playing.value = false
      cancelSpeak = null
    },
  })
}

defineExpose({ play, playing })
</script>

<template>
  <button
    class="audio-btn"
    :class="[variant, { on: playing }]"
    type="button"
    :aria-pressed="playing"
    :aria-label="playing ? `正在播放 ${textHint}` : `播放 ${textHint}`"
    @click="play"
  >
    <PlayIcon :playing="playing" :size="16" />
    <span>{{ playing ? '播放中…' : label }}</span>
  </button>
</template>

<style scoped>
.audio-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 48px;
  padding: 0 18px;
  border-radius: 18px;
  border: 0;
  font: inherit;
  font-family: var(--font-display, Fredoka, sans-serif);
  font-weight: 700;
  font-size: 15px;
  cursor: pointer;
  white-space: nowrap;
  transition: transform 0.12s ease, box-shadow 0.12s ease;
}
.audio-btn.primary {
  background: linear-gradient(145deg, #4d8ff8, #2f7cf6);
  color: #fff;
  box-shadow: 0 6px 0 #1f63d8;
}
.audio-btn.primary:hover {
  transform: translateY(-2px);
}
.audio-btn.primary:active {
  transform: translateY(3px);
  box-shadow: 0 3px 0 #1f63d8;
}
.audio-btn.secondary {
  background: #fff;
  border: 3px solid #b9d4ff;
  color: #2f7cf6;
  box-shadow: 0 5px 0 #9ec0f5;
}
.audio-btn.secondary:hover {
  transform: translateY(-2px);
}
.audio-btn.on {
  background: #fff4cc;
  color: #9a6a00;
  box-shadow: 0 5px 0 #e6b800;
}
</style>
