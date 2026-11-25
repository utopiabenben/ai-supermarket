export interface SpeechAssessRequest {
  text: string
  audioBlob?: Blob
  childId: string
  /** 浏览器语音识别到的文本（可选） */
  transcript?: string
  durationSec?: number
}

export interface SpeechAssessResult {
  provider: string
  /** true = 本地/演示评测；false = 云端正式评测 */
  mock: boolean
  score: number
  feedback: string
  accuracy?: number
  fluency?: number
  completeness?: number
  transcript?: string
  matched?: string[]
  missed?: string[]
  raw?: unknown
}

export interface SpeechAssessmentProvider {
  name: string
  assess(req: SpeechAssessRequest): Promise<SpeechAssessResult>
}
