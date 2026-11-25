import { localSpeechProvider } from './localProvider'
import type { SpeechAssessmentProvider } from './types'

/** @deprecated 请用 localSpeechProvider；保留别名避免旧引用断裂 */
export const mockSpeechProvider: SpeechAssessmentProvider = localSpeechProvider
