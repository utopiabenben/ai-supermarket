/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SPEECH_API_URL?: string
  readonly VITE_PLATFORM_API_URL?: string
  readonly VITE_PLATFORM_TENANT_SLUG?: string
  readonly VITE_PLATFORM_TENANT_ID?: string
  readonly VITE_PLATFORM_APPLICATION_KEY?: string
  readonly VITE_PLATFORM_TENANT_APP_ID?: string
  readonly VITE_PLATFORM_DEMO_EMAIL?: string
  readonly VITE_PLATFORM_DEMO_PASSWORD?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

/** Web Speech API（Chrome / Safari 前缀） */
interface SpeechRecognition extends EventTarget {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
  onresult: ((ev: SpeechRecognitionEvent) => void) | null
  onerror: ((ev: Event) => void) | null
  start(): void
  stop(): void
  abort(): void
}

interface SpeechRecognitionEvent extends Event {
  readonly results: SpeechRecognitionResultList
}

interface SpeechRecognitionResultList {
  readonly length: number
  item(index: number): SpeechRecognitionResult
  [index: number]: SpeechRecognitionResult
}

interface SpeechRecognitionResult {
  readonly isFinal: boolean
  readonly length: number
  item(index: number): SpeechRecognitionAlternative
  [index: number]: SpeechRecognitionAlternative
}

interface SpeechRecognitionAlternative {
  readonly transcript: string
  readonly confidence: number
}

interface Window {
  SpeechRecognition?: new () => SpeechRecognition
  webkitSpeechRecognition?: new () => SpeechRecognition
}
