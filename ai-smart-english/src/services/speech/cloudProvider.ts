import { localSpeechProvider } from './localProvider'
import type { SpeechAssessmentProvider, SpeechAssessRequest, SpeechAssessResult } from './types'

/**
 * 云端口语评测入口（腾讯云智聆等）：
 * - 前端只调自有后端 VITE_SPEECH_API_URL
 * - 失败时降级到本地评测，不阻断孩子练习
 */
export const cloudSpeechProvider: SpeechAssessmentProvider = {
  name: 'CloudSpeechProvider',
  async assess(req: SpeechAssessRequest): Promise<SpeechAssessResult> {
    const endpoint = import.meta.env.VITE_SPEECH_API_URL as string | undefined
    if (!endpoint) return localSpeechProvider.assess(req)

    try {
      const form = new FormData()
      form.append('text', req.text)
      form.append('childId', req.childId)
      if (req.transcript) form.append('transcript', req.transcript)
      if (req.durationSec != null) form.append('durationSec', String(req.durationSec))
      if (req.audioBlob) form.append('audio', req.audioBlob, 'utterance.webm')

      const res = await fetch(endpoint, { method: 'POST', body: form })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = (await res.json()) as SpeechAssessResult & { ok?: boolean; mode?: string }

      // 服务端若仍是占位/本地模式，按本地结果展示，但不暴露技术字样
      if (data.mode === 'local' || data.mock) {
        const local = await localSpeechProvider.assess(req)
        return {
          ...local,
          provider: data.provider || 'local+api',
          mock: true,
          feedback: data.feedback && !/POC|代理|密钥|智聆/.test(data.feedback) ? data.feedback : local.feedback,
          raw: data,
        }
      }

      return {
        provider: data.provider || 'cloud',
        mock: false,
        score: Number(data.score) || 0,
        feedback: data.feedback || '评测完成',
        accuracy: data.accuracy,
        fluency: data.fluency,
        completeness: data.completeness,
        transcript: data.transcript,
        matched: data.matched,
        missed: data.missed,
        raw: data,
      }
    } catch {
      // 网络失败：本地评测兜底
      return localSpeechProvider.assess(req)
    }
  },
}
