#!/usr/bin/env node
/**
 * Minimal BFF stub for mini-program:
 *   POST /auth/wechat  — placeholder (returns 501 until platform implements)
 *   POST /events       — HMAC-sign and forward to platform /internal/events
 *
 * Usage:
 *   PLATFORM_API_URL=http://127.0.0.1:3100/api/v1 \
 *   PLATFORM_TENANT_ID=... PLATFORM_WEBHOOK_SECRET=... \
 *   node server/bff-stub.mjs
 */
import http from 'node:http'
import { createHmac } from 'node:crypto'

const PORT = Number(process.env.BFF_PORT || 3200)
const platformBase = (process.env.PLATFORM_API_URL || 'http://127.0.0.1:3100/api/v1').replace(
  /\/$/,
  '',
)

function env(name) {
  return (process.env[name] || '').trim()
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (c) => chunks.push(c))
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function json(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json', 'access-control-allow-origin': '*' })
  res.end(JSON.stringify(body))
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'POST,GET,OPTIONS',
      'access-control-allow-headers': 'content-type,authorization',
    })
    res.end()
    return
  }

  if (req.method === 'GET' && req.url === '/health') {
    json(res, 200, {
      ok: true,
      hasTenantId: !!env('PLATFORM_TENANT_ID'),
      hasWebhookSecret: !!env('PLATFORM_WEBHOOK_SECRET'),
    })
    return
  }

  if (req.method === 'POST' && req.url === '/auth/wechat') {
    try {
      const raw = await readBody(req)
      const upstream = await fetch(`${platformBase}/auth/wechat`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: raw || '{}',
      })
      const text = await upstream.text()
      res.writeHead(upstream.status, {
        'content-type': 'application/json',
        'access-control-allow-origin': '*',
      })
      res.end(text || '{}')
    } catch (e) {
      json(res, 500, { message: e instanceof Error ? e.message : 'wechat proxy error' })
    }
    return
  }

  if (req.method === 'POST' && req.url === '/events') {
    try {
      const raw = await readBody(req)
      const input = JSON.parse(raw || '{}')
      const tenantId = env('PLATFORM_TENANT_ID')
      const clientId = env('PLATFORM_CLIENT_ID')
      const secret = env('PLATFORM_WEBHOOK_SECRET')
      if (!tenantId) {
        json(res, 500, { message: 'PLATFORM_TENANT_ID missing' })
        return
      }
      const body = JSON.stringify({
        eventType: input.eventType,
        idempotencyKey: input.idempotencyKey,
        payload: {
          ...(input.payload || {}),
          tenantAppId: input.payload?.tenantAppId || env('PLATFORM_TENANT_APP_ID') || undefined,
        },
      })
      const timestamp = String(Math.floor(Date.now() / 1000))
      const headers = {
        'content-type': 'application/json',
        'x-tenant-id': tenantId,
      }
      if (clientId) headers['x-client-id'] = clientId
      if (secret) {
        headers['x-timestamp'] = timestamp
        headers['x-signature'] = createHmac('sha256', secret)
          .update(`${timestamp}.${body}`)
          .digest('hex')
      }
      const upstream = await fetch(`${platformBase}/internal/events`, {
        method: 'POST',
        headers,
        body,
      })
      const text = await upstream.text()
      res.writeHead(upstream.status, {
        'content-type': 'application/json',
        'access-control-allow-origin': '*',
      })
      res.end(text || '{}')
    } catch (e) {
      json(res, 500, { message: e instanceof Error ? e.message : 'bff error' })
    }
    return
  }

  json(res, 404, { message: 'not found' })
})

server.listen(PORT, () => {
  console.log(`[bff-stub] http://127.0.0.1:${PORT}`)
})
