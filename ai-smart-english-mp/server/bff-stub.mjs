#!/usr/bin/env node
/**
 * Minimal BFF stub for mini-program:
 *   POST /auth/wechat  — placeholder (proxies to platform, 501 until implemented)
 *   POST /events       — HMAC-sign and forward to platform /internal/events
 *   GET  /tts?text=... — synthesize English audio (MP3), provider-keyed, key cached server-side
 *
 * Usage:
 *   PLATFORM_API_URL=http://127.0.0.1:3100/api/v1 \
 *   PLATFORM_TENANT_ID=... PLATFORM_WEBHOOK_SECRET=... \
 *   node server/bff-stub.mjs
 *
 * TTS:
 *   TTS_PROVIDER=dashscope|openai|edge|none   (default: dashscope)
 *   TTS_API_KEY=...                            (dashscope: sk-...; openai: sk-...)
 *   TTS_VOICE=...                              (dashscope voice, default: Serena; openai voice, default: alloy)
 *   TTS_CACHE_DIR=...                          (default: server/.tts-cache)
 *   TTS_CORS_ORIGIN=...                        (H5 dev: http://127.0.0.1:5173)
 *
 * Optional hardening:
 *   BFF_CLIENT_KEY=...       clients must send `x-bff-key` (recommended outside localhost)
 *   BFF_ALLOWED_ORIGIN=...   enable CORS for a single origin (mini-programs don't need CORS)
 */
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFile } from 'node:child_process'
import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

const PORT = Number(process.env.BFF_PORT || 3200)
const MAX_BODY_BYTES = 64 * 1024
const platformBase = (process.env.PLATFORM_API_URL || 'http://127.0.0.1:3100/api/v1').replace(
  /\/$/,
  '',
)

function env(name) {
  return (process.env[name] || '').trim()
}

function readBody(req, limit = MAX_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (c) => {
      size += c.length
      if (size > limit) {
        reject(Object.assign(new Error('payload too large'), { code: 413 }))
        req.destroy()
        return
      }
      chunks.push(c)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function json(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json' })
  res.end(JSON.stringify(body))
}

function applyCors(req, res) {
  const allowed = [env('BFF_ALLOWED_ORIGIN'), env('TTS_CORS_ORIGIN')].find(Boolean)
  if (!allowed) return
  const origin = req.headers.origin || ''
  if (origin !== allowed) return
  res.setHeader('access-control-allow-origin', allowed)
  res.setHeader('access-control-allow-methods', 'POST,GET,OPTIONS')
  res.setHeader('access-control-allow-headers', 'content-type,authorization,x-bff-key')
}

/* ---------------- TTS ---------------- */

const TTS_CACHE_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), env('TTS_CACHE_DIR') || '.tts-cache')
const ttsCache = new Map()

function ttsProvider() {
  const p = (env('TTS_PROVIDER') || 'dashscope').toLowerCase()
  return p === 'none' ? null : p
}

async function dashscopeTts(text, voice) {
  const key = env('TTS_API_KEY')
  if (!key) throw Object.assign(new Error('TTS_API_KEY missing'), { code: 500 })
  const up = await fetch('https://dashscope.aliyuncs.com/api/v1/services/aigc/text2audio/tts', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'authorization': `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: 'cosyvoice-v1',
      input: { text },
      parameters: { voice: voice || 'Serena', format: 'mp3', sample_rate: 22050 },
    }),
  })
  const ct = up.headers.get('content-type') || ''
  if (!up.ok || !ct.includes('audio')) {
    const err = await up.text().catch(() => '')
    throw Object.assign(new Error(`dashscope ${up.status}: ${err.slice(0, 200)}`), { code: 502 })
  }
  return Buffer.from(await up.arrayBuffer())
}

async function openaiTts(text, voice) {
  const key = env('TTS_API_KEY')
  if (!key) throw Object.assign(new Error('TTS_API_KEY missing'), { code: 500 })
  const up = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'authorization': `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini-tts',
      voice: voice || 'alloy',
      input: text,
      response_format: 'mp3',
    }),
  })
  if (!up.ok) {
    const err = await up.text().catch(() => '')
    throw Object.assign(new Error(`openai ${up.status}: ${err.slice(0, 200)}`), { code: 502 })
  }
  return Buffer.from(await up.arrayBuffer())
}

/** 兜底：系统 TTS（macOS say / Linux espeak-ng），输出 WAV（小程序 audio 支持） */
async function systemTts(text) {
  if (process.platform === 'win32') {
    throw Object.assign(new Error('system TTS unsupported on Windows, use dashscope/openai'), { code: 501 })
  }
  const wav = path.join(TTS_CACHE_DIR, `sys-${createHash('md5').update(text).digest('hex')}.wav`)
  fs.mkdirSync(TTS_CACHE_DIR, { recursive: true })
  const bin = process.platform === 'darwin' ? 'say' : 'espeak-ng'
  const runArgs = process.platform === 'darwin' ? ['-o', wav, text] : ['-w', wav, text]
  await new Promise((resolve, reject) => {
    execFile(bin, runArgs, (err) => (err ? reject(Object.assign(new Error('system tts failed'), { code: 501 })) : resolve()))
  })
  return fs.readFileSync(wav)
}

async function handleTts(req, res) {
  const u = new URL(req.url || '/', 'http://127.0.0.1')
  const text = (u.searchParams.get('text') || '').trim()
  if (!text) return json(res, 400, { message: 'text required' })
  if (text.length > 500) return json(res, 400, { message: 'text too long (max 500)' })
  const voice = u.searchParams.get('voice') || ''
  const fmt = u.searchParams.get('fmt') === 'wav' ? 'wav' : 'mp3'
  const key = createHash('md5').update(`${ttsProvider()}|${voice}|${text}`).digest('hex')
  const cacheFile = path.join(TTS_CACHE_DIR, `${key}.${fmt === 'wav' ? 'wav' : 'mp3'}`)

  const cached = ttsCache.get(key) || (fs.existsSync(cacheFile) ? fs.readFileSync(cacheFile) : null)
  if (cached) {
    res.writeHead(200, { 'content-type': fmt === 'wav' ? 'audio/wav' : 'audio/mpeg', 'x-tts-source': 'cache' })
    res.end(cached)
    return
  }

  const provider = ttsProvider()
  let buf
  let isWav = false
  try {
    if (provider === 'dashscope') buf = await dashscopeTts(text, voice)
    else if (provider === 'openai') buf = await openaiTts(text, voice)
    else if (provider === 'edge') {
      // 无 key 的浏览器 TTS 引擎（edge-tts 包，需 npm i edge-tts）
      try {
        const mod = await import('edge-tts')
        const tts = mod.default ? mod.default : mod
        const synth = new (tts.EdgeTts || tts)({ voice: voice || 'en-US-AriaNeural' })
        const chunks = []
        for await (const c of synth.stream()) chunks.push(c)
        buf = Buffer.concat(chunks)
      } catch (e) {
        if (process.env.DEBUG_TTS_EDGE) console.error(e)
        buf = await systemTts(text)
      }
    } else if (provider === 'none') {
      buf = await systemTts(text)
    } else buf = await systemTts(text)
    mime = provider === 'none' || buf.length < 1024 && !/ID3/.test(buf.slice(0, 3)) ? 'audio/wav' : 'audio/mpeg'
  } catch (e) {
    return json(res, e?.code || 500, { message: e instanceof Error ? e.message : 'tts error', provider })
  }

  fs.mkdirSync(TTS_CACHE_DIR, { recursive: true })
  fs.writeFileSync(cacheFile, buf)
  ttsCache.set(key, buf)
  res.writeHead(200, { 'content-type': mime, 'x-tts-source': provider || 'system' })
  res.end(buf)
}

function clientKeyOk(req) {
  const expected = env('BFF_CLIENT_KEY')
  if (!expected) return true // localhost/dev mode
  const provided = req.headers['x-bff-key'] || ''
  const a = Buffer.from(String(provided))
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

const server = http.createServer(async (req, res) => {
  applyCors(req, res)
  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    res.end()
    return
  }

  if (req.method === 'GET' && req.url === '/health') {
    json(res, 200, {
      ok: true,
      hasTenantId: !!env('PLATFORM_TENANT_ID'),
      hasWebhookSecret: !!env('PLATFORM_WEBHOOK_SECRET'),
      clientKeyRequired: !!env('BFF_CLIENT_KEY'),
    })
    return
  }

  if (!clientKeyOk(req)) {
    json(res, 401, { message: 'invalid x-bff-key' })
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
      res.writeHead(upstream.status, { 'content-type': 'application/json' })
      res.end(text || '{}')
    } catch (e) {
      json(res, e?.code || 500, {
        message: e instanceof Error ? e.message : 'wechat proxy error',
      })
    }
    return
  }

  if (req.method === 'POST' && req.url === '/events') {
    try {
      const raw = await readBody(req)
      let input
      try {
        input = JSON.parse(raw || '{}')
      } catch {
        json(res, 400, { message: 'invalid JSON body' })
        return
      }
      if (!input.eventType || !input.idempotencyKey) {
        json(res, 400, { message: 'eventType and idempotencyKey are required' })
        return
      }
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
      res.writeHead(upstream.status, { 'content-type': 'application/json' })
      res.end(text || '{}')
    } catch (e) {
      json(res, e?.code || 500, { message: e instanceof Error ? e.message : 'bff error' })
    }
    return
  }

  json(res, 404, { message: 'not found' })
})

server.listen(PORT, () => {
  console.log(`[bff-stub] http://127.0.0.1:${PORT}`)
})
