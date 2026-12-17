/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PLATFORM_API_URL?: string
  readonly VITE_PLATFORM_TENANT_SLUG?: string
  readonly VITE_PLATFORM_TENANT_ID?: string
  readonly VITE_PLATFORM_TENANT_APP_ID?: string
  readonly VITE_PLATFORM_APPLICATION_KEY?: string
  readonly VITE_PLATFORM_DEMO_EMAIL?: string
  readonly VITE_PLATFORM_DEMO_PASSWORD?: string
  readonly VITE_PLATFORM_DEMO_LOGIN?: string
  readonly VITE_PLATFORM_GATE_STRICT?: string
  readonly VITE_PLATFORM_BFF_URL?: string
  readonly VITE_SONG_BASE_URL?: string
  /** 歌词 JSON / worksheet 等，默认 https://api.sharedao.site */
  readonly VITE_SONG_API_BASE_URL?: string
  readonly VITE_SPEECH_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module '*.vue' {
  import { DefineComponent } from 'vue'
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const component: DefineComponent<{}, {}, any>
  export default component
}
