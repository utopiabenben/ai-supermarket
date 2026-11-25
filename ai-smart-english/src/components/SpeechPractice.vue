<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue'
import { cloudSpeechProvider } from '@/services/speech/cloudProvider'
import type { SpeechAssessResult } from '@/services/speech/types'

const props = defineProps<{
  phrase: string
  childId: string
}>()

const emit = defineEmits<{
  assessed: [result: SpeechAssessResult]
}>()

const recording = ref(false)
const busy = ref(false)
const localMsg = ref('')
const interim = ref('')
const media = ref<MediaRecorder | null>(null)
const chunks = ref<Blob[]>([])
const startedAt = ref(0)
let recognition: SpeechRecognition | null = null
let finalTranscript = ''

watch(
  () => props.phrase,
  () => {
    localMsg.value = ''
    interim.value = ''
    finalTranscript = ''
  },
)

onUnmounted(() => {
  stopRecognition()
  if (media.value && recording.value) media.value.stop()
})

type SpeechRecCtor = new () => SpeechRecognition

function getRecognitionCtor(): SpeechRecCtor | null {
  const w = window as Window & {
    SpeechRecognition?: SpeechRecCtor
    webkitSpeechRecognition?: SpeechRecCtor
  }
  return w.SpeechRecognition || w.webkitSpeechRecognition || null
}

function startRecognition() {
  stopRecognition()
  finalTranscript = ''
  interim.value = ''
  const Ctor = getRecognitionCtor()
  if (!Ctor) return
  const rec = new Ctor()
  rec.lang = 'en-US'
  rec.continuous = true
  rec.interimResults = true
  rec.maxAlternatives = 1
  rec.onresult = (ev: SpeechRecognitionEvent) => {
    let interimText = ''
    let finalText = ''
    for (let i = 0; i < ev.results.length; i++) {
      const r = ev.results[i]
      if (r.isFinal) finalText += r[0].transcript
      else interimText += r[0].transcript
    }
    if (finalText) finalTranscript = `${finalTranscript} ${finalText}`.trim()
    interim.value = (finalTranscript || interimText).trim()
  }
  rec.onerror = () => {
    /* 识别失败不阻断录音评分 */
  }
  try {
    rec.start()
    recognition = rec
  } catch {
    recognition = null
  }
}

function stopRecognition() {
  if (!recognition) return
  try {
    recognition.onresult = null
    recognition.stop()
  } catch {
    try {
      recognition.abort()
    } catch {
      /* ignore */
    }
  }
  recognition = null
}

async function startRec() {
  localMsg.value = ''
  interim.value = ''
  finalTranscript = ''
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
      ? 'audio/webm;codecs=opus'
      : MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : undefined
    const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream)
    chunks.value = []
    rec.ondataavailable = (e) => {
      if (e.data.size) chunks.value.push(e.data)
    }
    rec.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop())
      stopRecognition()
      const blob = new Blob(chunks.value, { type: rec.mimeType || 'audio/webm' })
      const durationSec = Math.max(0.2, (Date.now() - startedAt.value) / 1000)
      const transcript = (finalTranscript || interim.value).trim()
      await assess({ blob, transcript, durationSec })
    }
    media.value = rec
    startedAt.value = Date.now()
    startRecognition()
    rec.start(200)
    recording.value = true
  } catch {
    localMsg.value = '还没有麦克风权限。可先点上面的「听一听」，或选「听读参与」。'
  }
}

function stopRec() {
  if (!media.value) return
  media.value.stop()
  recording.value = false
}

async function assess(opts?: { blob?: Blob; transcript?: string; durationSec?: number }) {
  busy.value = true
  localMsg.value = ''
  try {
    const res = await cloudSpeechProvider.assess({
      text: props.phrase,
      audioBlob: opts?.blob,
      childId: props.childId,
      transcript: opts?.transcript,
      durationSec: opts?.durationSec,
    })
    emit('assessed', res)
  } finally {
    busy.value = false
  }
}

async function listenOnly() {
  await assess({})
}
</script>

<template>
  <div class="practice">
    <button
      class="mic"
      type="button"
      :class="{ recording, busy }"
      :disabled="busy"
      :aria-label="recording ? '结束录音' : '开始录音'"
      @click="recording ? stopRec() : startRec()"
    >
      <span class="mic-icon">{{ recording ? '■' : '🎙' }}</span>
    </button>

    <p class="status">
      <template v-if="busy">正在评分…</template>
      <template v-else-if="recording">录音中，说完再点一下</template>
      <template v-else>点麦克风开始跟读</template>
    </p>

    <p v-if="interim" class="heard">听到：{{ interim }}</p>
    <p v-if="localMsg" class="err">{{ localMsg }}</p>

    <button class="ghost" type="button" :disabled="busy || recording" @click="listenOnly">
      不会说？听读参与
    </button>
  </div>
</template>

<style scoped>
.practice {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 8px 0 4px;
}
.mic {
  width: 88px;
  height: 88px;
  border-radius: 50%;
  border: 0;
  cursor: pointer;
  background: linear-gradient(145deg, #4d8df8, #3478f6);
  box-shadow: 0 12px 28px rgba(52, 120, 246, 0.35);
  color: #fff;
  display: grid;
  place-items: center;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.mic:hover:not(:disabled) {
  transform: translateY(-1px);
}
.mic:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}
.mic.recording {
  background: linear-gradient(145deg, #ed6c73, #c9444c);
  box-shadow: 0 12px 28px rgba(201, 68, 76, 0.35);
  animation: pulse 1.2s ease-in-out infinite;
}
.mic.busy {
  opacity: 0.7;
}
.mic-icon {
  font-size: 34px;
  line-height: 1;
}
.status {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  color: #1f2a44;
}
.heard {
  margin: 0;
  max-width: 420px;
  font-size: 13px;
  font-weight: 700;
  color: #3478f6;
  text-align: center;
}
.err {
  margin: 0;
  max-width: 420px;
  font-size: 13px;
  color: #b42318;
  text-align: center;
}
.ghost {
  margin-top: 4px;
  border: 0;
  background: transparent;
  color: #6b7c99;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
  padding: 4px 8px;
}
.ghost:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
@keyframes pulse {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.04);
  }
}
</style>
