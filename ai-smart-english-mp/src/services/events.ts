import { postPlatformEvent } from '@/services/platform/client'
import { bffBase, tenantAppId } from '@/services/platform/config'
import type { PlatformEventType } from '@/services/platform/types'

/** Fire-and-forget platform event. Missing BFF only logs — never blocks learning. */
export async function emitLearningEvent(
  eventType: PlatformEventType,
  payload: Record<string, unknown> = {},
) {
  if (!bffBase()) {
    console.info('[events] skip (no BFF)', eventType, payload)
    return
  }
  try {
    await postPlatformEvent({
      eventType,
      idempotencyKey: `${eventType}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      payload: {
        ...payload,
        tenantAppId: tenantAppId() || undefined,
        applicationKey: 'ai-smart-english',
      },
    })
  } catch (e) {
    console.warn('[events] failed', eventType, e)
  }
}
