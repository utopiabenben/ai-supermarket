import { speechApiUrl } from '@/services/platform/config'

export type SpeechAssessResult = {
  ok: boolean
  score?: number
  pass?: boolean
  stars?: number
  accuracy?: number
  fluency?: number
  completeness?: number
  transcript?: string
  matched?: string[]
  missed?: string[]
  feedback?: string
  message?: string
  degraded?: boolean
}

export type AssessSpeechOptions = {
  durationSec?: number
  /** 听读参与：无录音，只提交文本标记 */
  listenOnly?: boolean
}

/**
 * Upload recording to speech assess endpoint.
 * On missing URL / network / non-2xx → degraded self-review path.
 */
export function assessSpeech(
  tempFilePath: string | '',
  referenceText: string,
  opts: AssessSpeechOptions = {},
): Promise<SpeechAssessResult> {
  const url = speechApiUrl()
  if (!url) {
    return Promise.resolve({
      ok: false,
      degraded: true,
      message: '未配置口语评测地址，已降级为自评',
    })
  }

  const formData: Record<string, string> = {
    text: referenceText,
    reference: referenceText,
  }
  if (opts.durationSec != null && Number.isFinite(opts.durationSec)) {
    formData.durationSec = String(opts.durationSec)
  }
  if (opts.listenOnly) {
    formData.listenOnly = '1'
    formData.mode = 'listen'
  }

  // Listen-only: no audio file — use request JSON fallback via upload of empty not allowed;
  // call assess with a tiny silent workaround: POST multipart without file using uni.request is hard,
  // so we upload a 1x1 placeholder by using request to a listen endpoint shape.
  if (opts.listenOnly || !tempFilePath) {
    return new Promise((resolve) => {
      uni.request({
        url,
        method: 'POST',
        header: { 'content-type': 'application/json' },
        data: {
          text: referenceText,
          reference: referenceText,
          listenOnly: '1',
          mode: 'listen',
          durationSec: opts.durationSec || 0,
        },
        timeout: 15000,
        success: (res) => resolve(parseAssessBody(res.statusCode || 0, res.data)),
        fail: () =>
          resolve({
            ok: false,
            degraded: true,
            message: '口语评测不可用，已降级自评',
          }),
      })
    })
  }

  return new Promise((resolve) => {
    uni.uploadFile({
      url,
      filePath: tempFilePath,
      name: 'audio',
      formData,
      timeout: 20000,
      success: (res) => resolve(parseAssessBody(res.statusCode || 0, res.data)),
      fail: () =>
        resolve({
          ok: false,
          degraded: true,
          message: '口语评测不可用，已降级自评',
        }),
    })
  })
}

function parseAssessBody(statusCode: number, data: unknown): SpeechAssessResult {
  if (statusCode < 200 || statusCode >= 300) {
    return {
      ok: false,
      degraded: true,
      message: `评测服务 ${statusCode}，已降级自评`,
    }
  }
  try {
    const body =
      typeof data === 'string' ? JSON.parse(data) : (data as Record<string, unknown>)
    const score = Number(body?.score ?? body?.overall ?? NaN)
    const pass = typeof body?.pass === 'boolean' ? body.pass : score >= 60
    const stars = Number(body?.stars)
    return {
      ok: true,
      score: Number.isFinite(score) ? score : undefined,
      pass,
      stars: Number.isFinite(stars) ? stars : undefined,
      accuracy: numOrUndef(body?.accuracy),
      fluency: numOrUndef(body?.fluency),
      completeness: numOrUndef(body?.completeness),
      transcript: typeof body?.transcript === 'string' ? body.transcript : '',
      matched: Array.isArray(body?.matched) ? (body.matched as string[]) : [],
      missed: Array.isArray(body?.missed) ? (body.missed as string[]) : [],
      feedback: typeof body?.feedback === 'string' ? body.feedback : undefined,
      message:
        (typeof body?.message === 'string' && body.message) ||
        (typeof body?.feedback === 'string' && body.feedback) ||
        (pass ? '评测通过' : '建议再练'),
    }
  } catch {
    return { ok: false, degraded: true, message: '评测结果解析失败，已降级自评' }
  }
}

function numOrUndef(v: unknown) {
  const n = Number(v)
  return Number.isFinite(n) ? n : undefined
}
