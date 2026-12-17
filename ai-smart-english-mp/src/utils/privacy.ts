/**
 * 微信小程序隐私协议授权（麦克风等隐私接口前置）。
 * 基础库不支持时优雅降级。
 */

type WxPrivacyResolve = (payload: { event: 'agree' | 'disagree'; buttonId?: string }) => void

function getWx(): Record<string, unknown> | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const g = globalThis as any
    if (g && typeof g.wx === 'object' && g.wx) return g.wx as Record<string, unknown>
  } catch {
    /* ignore */
  }
  return null
}

/** 确保已同意微信侧「用户隐私保护指引」 */
export function ensurePrivacyAuthorize(): Promise<boolean> {
  return new Promise((resolve) => {
    const w = getWx()
    const requireAuth = w?.requirePrivacyAuthorize
    if (typeof requireAuth !== 'function') {
      resolve(true)
      return
    }
    ;(requireAuth as (opts: {
      success?: () => void
      fail?: () => void
    }) => void)({
      success: () => resolve(true),
      fail: () => {
        uni.showToast({
          title: '需同意隐私保护指引后才能使用该功能',
          icon: 'none',
          duration: 2500,
        })
        resolve(false)
      },
    })
  })
}

/** 麦克风权限：先隐私指引，再 scope.record */
export async function ensureRecordPermission(tips?: string): Promise<boolean> {
  const privacyOk = await ensurePrivacyAuthorize()
  if (!privacyOk) return false

  return new Promise((resolve) => {
    uni.authorize({
      scope: 'scope.record',
      success: () => resolve(true),
      fail: () => {
        uni.showModal({
          title: '需要麦克风',
          content: tips || '跟读/跟唱评分需要使用麦克风，请在设置中允许录音权限。',
          confirmText: '去设置',
          success: (res) => {
            if (res.confirm) uni.openSetting({})
          },
        })
        resolve(false)
      },
    })
  })
}

/** App 启动时挂上隐私授权监听 */
export function setupPrivacyListeners() {
  const w = getWx()
  const onNeed = w?.onNeedPrivacyAuthorization
  if (typeof onNeed !== 'function') return

  ;(onNeed as (cb: (resolve: WxPrivacyResolve) => void) => void)((resolve) => {
    uni.showModal({
      title: '用户隐私保护提示',
      content:
        '使用跟读、跟唱等功能前，请阅读并同意《隐私政策》。我们仅在必要场景使用麦克风等权限。',
      confirmText: '同意',
      cancelText: '拒绝',
      success: (res) => {
        if (res.confirm) resolve({ event: 'agree', buttonId: 'agree-btn' })
        else resolve({ event: 'disagree' })
      },
      fail: () => resolve({ event: 'disagree' }),
    })
  })
}
