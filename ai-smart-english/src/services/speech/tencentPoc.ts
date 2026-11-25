import { cloudSpeechProvider } from './cloudProvider'
import type { SpeechAssessmentProvider } from './types'

/** @deprecated 请用 cloudSpeechProvider；保留别名避免旧引用断裂 */
export const tencentSpeechPocProvider: SpeechAssessmentProvider = cloudSpeechProvider
