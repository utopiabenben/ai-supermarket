export interface H5pQuestionEvent {
  contentId: string
  questionId: string
  answer: unknown
  correct?: boolean
  occurredAt: string
}

const buffer: H5pQuestionEvent[] = []

/** H5P 题目级回传 POC：真实环境应从 xAPI / 受控桥接写入 */
export function ingestH5pEvent(event: Omit<H5pQuestionEvent, 'occurredAt'> & { occurredAt?: string }) {
  const row: H5pQuestionEvent = {
    ...event,
    occurredAt: event.occurredAt ?? new Date().toISOString(),
  }
  buffer.push(row)
  return row
}

export function listH5pEvents() {
  return [...buffer]
}

export function clearH5pEvents() {
  buffer.length = 0
}
