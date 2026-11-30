import { createHmac, timingSafeEqual } from 'node:crypto'
import type { Connect, Plugin } from 'vite'

type Json = Record<string, unknown>

function readBody(req: Connect.IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)))
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function env(name: string, fallback = '') {
  return (process.env[name] || fallback).trim()
}

function signPayload(secret: string, timestamp: string, body: string) {
  return createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex')
}

/**
 * Dev/prod-shaped BFF: browser calls /api/platform/* ;
 * server holds CLIENT_SECRET / WEBHOOK_SECRET and signs platform events.
 */
export function platformBffPlugin(): Plugin {
  return {
    name: 'ai-smart-platform-bff',
    configureServer(server) {
      server.middlewares.use('/api/platform/events', async (req, res, next) => {
        if (req.method !== 'POST') {
          next()
          return
        }
        try {
          const raw = await readBody(req)
          const input = JSON.parse(raw || '{}') as Json
          const platformBase = env(
            'PLATFORM_API_URL',
            'http://127.0.0.1:3100/api/v1',
          ).replace(/\/$/, '')
          const tenantId = env('PLATFORM_TENANT_ID')
          const clientId = env('PLATFORM_CLIENT_ID')
          const webhookSecret = env('PLATFORM_WEBHOOK_SECRET')
          const tenantAppId = env('PLATFORM_TENANT_APP_ID')

          if (!tenantId) {
            res.statusCode = 500
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ message: 'PLATFORM_TENANT_ID missing on BFF' }))
            return
          }

          const payload = {
            ...((input.payload as Json) || {}),
            tenantAppId:
              ((input.payload as Json | undefined)?.tenantAppId as string) ||
              tenantAppId ||
              undefined,
          }
          const body = JSON.stringify({
            eventType: input.eventType,
            idempotencyKey: input.idempotencyKey,
            payload,
          })
          const timestamp = String(Math.floor(Date.now() / 1000))
          const headers: Record<string, string> = {
            'content-type': 'application/json',
            'x-tenant-id': tenantId,
          }
          if (clientId) headers['x-client-id'] = clientId
          if (webhookSecret) {
            headers['x-timestamp'] = timestamp
            headers['x-signature'] = signPayload(webhookSecret, timestamp, body)
          }

          const upstream = await fetch(`${platformBase}/internal/events`, {
            method: 'POST',
            headers,
            body,
          })
          const text = await upstream.text()
          res.statusCode = upstream.status
          res.setHeader('Content-Type', 'application/json')
          res.end(text || '{}')
        } catch (e) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(
            JSON.stringify({
              message: e instanceof Error ? e.message : 'bff error',
            }),
          )
        }
      })

      server.middlewares.use('/api/platform/health', (_req, res) => {
        res.setHeader('Content-Type', 'application/json')
        res.end(
          JSON.stringify({
            ok: true,
            hasTenantId: !!env('PLATFORM_TENANT_ID'),
            hasWebhookSecret: !!env('PLATFORM_WEBHOOK_SECRET'),
            platformApi: env('PLATFORM_API_URL', 'http://127.0.0.1:3100/api/v1'),
          }),
        )
      })
    },
  }
}

/** For unit tests / scripts */
export function verifySignature(
  secret: string,
  timestamp: string,
  body: string,
  signature: string,
) {
  const expected = signPayload(secret, timestamp, body)
  const a = Buffer.from(expected)
  const b = Buffer.from(signature)
  return a.length === b.length && timingSafeEqual(a, b)
}
