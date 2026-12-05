import { apiBase, tenantAppId } from './config'
import { fetchEntitlements, loadSession, request } from './client'
import { emitLearningEvent } from '@/services/events'

type PlanRow = {
  id: string
  planCode: string
  name: string
  price: string | number
}

type AppRow = {
  id: string
  applicationKey?: string
  key?: string
}

type CheckoutResult = {
  order: { id: string }
  payment: { id: string; providerRef?: string | null }
  checkoutUrl?: string
  provider: string
  raw?: Record<string, unknown>
}

function formatPlatformError(e: unknown): string {
  const raw = e instanceof Error ? e.message : String(e)
  // platform 400: "msg" or platform 400: ["a","b"]
  const m = raw.match(/^platform\s+(\d+):\s*(.*)$/s)
  if (!m) return raw.slice(0, 120)
  const status = m[1]
  let detail = m[2]
  try {
    const parsed = JSON.parse(detail)
    if (Array.isArray(parsed)) detail = parsed.join('；')
    else if (typeof parsed === 'string') detail = parsed
    else detail = JSON.stringify(parsed)
  } catch {
    /* keep */
  }
  if (status === '401') return '登录已失效，请重新登录后再订阅'
  if (status === '403') return '当前账号无订阅权限'
  if (/tenant context/i.test(detail)) return '缺少租户信息，请退出后重新微信登录'
  if (/tenant app not found/i.test(detail)) return '租户应用未配置，请检查 TENANT_APP_ID'
  if (/plan not found/i.test(detail)) return '套餐不存在，请稍后重试'
  return detail.slice(0, 80) || `请求失败(${status})`
}

async function authed<T>(path: string, opts: { method?: 'GET' | 'POST'; body?: unknown } = {}) {
  const s = loadSession()
  if (!s?.accessToken) throw new Error('请先登录')
  if (!s.tenantId) throw new Error('缺少租户信息，请退出后重新微信登录')
  try {
    return await request<T>(path, {
      method: opts.method || 'GET',
      body: opts.body,
      token: s.accessToken,
    })
  } catch (e) {
    throw new Error(formatPlatformError(e))
  }
}

async function resolveApplicationId(): Promise<string> {
  const apps = await authed<AppRow[]>('/applications')
  const hit =
    apps.find((a) => a.applicationKey === 'ai-smart-english' || a.key === 'ai-smart-english') ||
    apps[0]
  if (!hit?.id) throw new Error('未找到 ai-smart-english 应用')
  return hit.id
}

export async function listEnglishPlans(): Promise<PlanRow[]> {
  const appId = await resolveApplicationId()
  return authed<PlanRow[]>(`/applications/${appId}/plans`)
}

async function resolveTenantAppId(applicationId: string): Promise<string> {
  const configured = tenantAppId()
  if (configured) return configured
  const s = loadSession()
  const tenantId = s?.tenantId
  if (!tenantId) throw new Error('缺少租户上下文，请重新登录')
  const apps = await authed<Array<{ id: string; applicationId: string }>>(
    `/tenants/${tenantId}/apps`,
  )
  const hit = apps.find((a) => a.applicationId === applicationId) || apps[0]
  if (!hit?.id) throw new Error('未找到租户应用实例')
  return hit.id
}

async function assertLearningBasic(): Promise<boolean> {
  const ents = await fetchEntitlements()
  return ents.some((e) => e.code === 'learning.basic' && !e.revokedAt)
}

async function completeSandboxCheckout(checkoutUrl: string) {
  const url = checkoutUrl.startsWith('http')
    ? checkoutUrl
    : `${apiBase()}${checkoutUrl.startsWith('/') ? '' : '/'}${checkoutUrl}`

  await new Promise<void>((resolve, reject) => {
    uni.request({
      url,
      method: 'GET',
      timeout: 15000,
      success: (res) => {
        if ((res.statusCode || 0) >= 200 && (res.statusCode || 0) < 300) resolve()
        else reject(new Error(`沙箱确认失败 HTTP ${res.statusCode}`))
      },
      fail: (e) => reject(new Error(e.errMsg || '沙箱确认网络错误')),
    })
  })
}

/**
 * Sandbox-first subscribe for mini-program demo:
 * 1) POST /subscriptions (instant paid)
 * 2) else POST /billing/checkout + hit sandbox complete URL
 * Then verify learning.basic entitlement exists.
 */
export async function checkoutAndActivate(planCode = 'starter'): Promise<{
  ok: boolean
  message: string
  provider?: string
}> {
  const applicationId = await resolveApplicationId()
  const tenantApp = await resolveTenantAppId(applicationId)

  const plans = await listEnglishPlans()
  const plan = plans.find((p) => p.planCode === planCode) || plans[0]
  if (!plan) throw new Error('暂无可用套餐，请稍后重试')

  let provider = 'sandbox'
  let lastErr: Error | null = null

  // Path A: instant sandbox subscribe
  try {
    await authed('/subscriptions', {
      method: 'POST',
      body: { tenantAppId: tenantApp, planId: plan.id },
    })
    await emitLearningEvent('order.paid', {
      planId: plan.id,
      planCode: plan.planCode,
      via: 'subscriptions',
    })
    provider = 'sandbox'
  } catch (e) {
    lastErr = e instanceof Error ? e : new Error(String(e))
    // Path B: checkout + sandbox webhook complete
    try {
      const checkout = await authed<CheckoutResult>('/billing/checkout', {
        method: 'POST',
        body: { tenantAppId: tenantApp, planId: plan.id },
      })
      provider = checkout.provider || 'unknown'

      if (checkout.provider === 'sandbox' && checkout.checkoutUrl) {
        await completeSandboxCheckout(checkout.checkoutUrl)
        await emitLearningEvent('order.paid', {
          planId: plan.id,
          orderId: checkout.order.id,
          via: 'sandbox-checkout',
        })
        lastErr = null
      } else if (checkout.provider === 'wechat') {
        const raw = checkout.raw || {}
        const payParams = (raw.payParams || raw.jsapi || null) as
          | {
              timeStamp: string
              nonceStr: string
              package: string
              signType: string
              paySign: string
            }
          | null

        if (payParams && typeof wx !== 'undefined' && wx.requestPayment) {
          await new Promise<void>((resolve, reject) => {
            wx.requestPayment({
              ...payParams,
              success: () => resolve(),
              fail: (err: { errMsg?: string }) =>
                reject(new Error(err.errMsg || '微信支付取消')),
            })
          })
          await emitLearningEvent('order.paid', {
            planId: plan.id,
            orderId: checkout.order.id,
            via: 'wechat',
          })
          lastErr = null
        } else {
          throw new Error('微信商户号未就绪，当前无法真支付。请使用沙箱即时开通。')
        }
      } else {
        throw lastErr || new Error(`未知支付提供方：${checkout.provider}`)
      }
    } catch (e2) {
      throw e2 instanceof Error ? e2 : lastErr || new Error(String(e2))
    }
  }

  // Verify entitlement actually landed (this was the confusing "success but 未订阅" case)
  const ok = await assertLearningBasic()
  if (!ok) {
    return {
      ok: false,
      message: '支付/开通已提交，但权益尚未到账，请点「刷新订阅状态」或稍后重试',
      provider,
    }
  }

  return {
    ok: true,
    message: provider === 'sandbox' ? '沙箱订阅已开通，可以去歌曲乐园啦' : '订阅已开通',
    provider,
  }
}

declare const wx: {
  requestPayment: (opts: Record<string, unknown>) => void
}
