import { scoreSpeech } from '@/utils/speechScore'
import type { SpeechAssessmentProvider, SpeechAssessRequest, SpeechAssessResult } from './types'

/** 本地完整评测：识别文本 + 目标句比对（不依赖云密钥） */
export const localSpeechProvider: SpeechAssessmentProvider = {
  name: 'LocalSpeechProvider',
  async assess(req: SpeechAssessRequest): Promise<SpeechAssessResult> {
    const hasAudio = !!req.audioBlob && req.audioBlob.size > 800
    const detail = scoreSpeech(req.text, req.transcript || '', {
      durationSec: req.durationSec,
      hasAudio,
    })
    return {
      provider: 'local',
      mock: true,
      score: detail.score,
      feedback: detail.feedback,
      accuracy: detail.accuracy,
      fluency: detail.fluency,
      completeness: detail.completeness,
      transcript: detail.transcript,
      matched: detail.matched,
      missed: detail.missed,
      raw: detail,
    }
  },
}
