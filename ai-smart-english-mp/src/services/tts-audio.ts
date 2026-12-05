/**
 * Server TTS → download → local play (reuses song-audio path for WeChat reliability).
 */
import { speechTtsBaseUrl } from '@/services/platform/config'
import {
  createSongAudio,
  type SongAudioController,
} from '@/services/song-audio'

let active: SongAudioController | null = null
let speakToken = 0

export type SpeakEnglishOptions = {
  lang?: string
  onProgress?: (pct: number) => void
  onError?: (message: string) => void
}

function resolveTtsUrl(text: string, lang: string): Promise<string> {
  const base = speechTtsBaseUrl()
  if (!base) return Promise.reject(new Error('未配置口语/TTS 服务地址'))

  const qs = `text=${encodeURIComponent(text)}&lang=${encodeURIComponent(lang)}`
  const endpoint = `${base}/tts?${qs}`

  return new Promise((resolve, reject) => {
    uni.request({
      url: endpoint,
      method: 'GET',
      timeout: 20000,
      success: (res) => {
        if ((res.statusCode || 0) < 200 || (res.statusCode || 0) >= 300) {
          reject(new Error(`TTS ${res.statusCode}`))
          return
        }
        const body = res.data as { ok?: boolean; url?: string; message?: string }
        if (!body?.url) {
          reject(new Error(body?.message || 'TTS 未返回音频地址'))
          return
        }
        resolve(body.url)
      },
      fail: (e) => reject(new Error(e.errMsg || 'TTS 请求失败')),
    })
  })
}

/** Stop any in-flight demo audio. */
export function stopSpeakEnglish() {
  speakToken += 1
  if (active) {
    active.destroy()
    active = null
  }
}

/**
 * Speak English text via server TTS. Auto-plays.
 * Resolves when playback ends (or after a safety timeout).
 */
export async function speakEnglish(
  text: string,
  opts: SpeakEnglishOptions = {},
): Promise<SongAudioController> {
  const clean = String(text || '').trim()
  if (!clean) throw new Error('朗读文本为空')

  if (active) {
    active.destroy()
    active = null
  }
  const token = ++speakToken

  const url = await resolveTtsUrl(clean, opts.lang || 'en')
  if (token !== speakToken) throw new Error('已取消')

  let ended!: () => void
  const endedP = new Promise<void>((resolve) => {
    ended = resolve
  })

  const ctrl = await createSongAudio(url, {
    onProgress: opts.onProgress,
    onError: (m) => {
      opts.onError?.(m)
      ended()
    },
    onEnded: () => ended(),
    onStop: () => ended(),
  })
  if (token !== speakToken) {
    ctrl.destroy()
    throw new Error('已取消')
  }
  active = ctrl
  ctrl.play()

  const words = clean.split(/\s+/).filter(Boolean).length
  const safetyMs = Math.min(12000, Math.max(2500, words * 700 + 1500))
  await Promise.race([endedP, new Promise<void>((r) => setTimeout(r, safetyMs))])
  if (token !== speakToken) throw new Error('已取消')
  return ctrl
}
