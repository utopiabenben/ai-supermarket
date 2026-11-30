import { fileURLToPath, URL } from 'node:url'
import { loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import type { Plugin } from 'vite'
import { defineConfig } from 'vite'
import { platformBffPlugin } from './server/platformBff'

/**
 * 口语评测后端代理：
 * - 默认：本地完整评测（根据 transcript / 音频体量返回儿童友好反馈）
 * - 若配置 TENCENT_SECRET_ID + TENCENT_SECRET_KEY，可在此扩展转发腾讯云智聆
 */
function speechPocApi(): Plugin {
  return {
    name: 'ai-smart-speech-assess-api',
    configureServer(server) {
      server.middlewares.use('/api/speech/assess', async (req, res, next) => {
        if (req.method !== 'POST') {
          next()
          return
        }
        const chunks: Buffer[] = []
        for await (const chunk of req) {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
        }
        const raw = Buffer.concat(chunks)
        // multipart 粗解析：拿 text / transcript / 音频大小
        const asText = raw.toString('utf8')
        const pick = (name: string) => {
          const m = asText.match(new RegExp(`name="${name}"[\\s\\S]*?\\r?\\n\\r?\\n([\\s\\S]*?)\\r?\\n--`))
          return m?.[1]?.trim() || ''
        }
        const text = pick('text') || 'Hello'
        const transcript = pick('transcript')
        const durationSec = Number(pick('durationSec') || 0) || undefined
        const hasAudio = raw.length > 1500

        // 简易服务端打分（与前端 localProvider 同思路，保证无识别时也有反馈）
        const norm = (s: string) =>
          s
            .toLowerCase()
            .replace(/[^a-z'\s]/g, ' ')
            .split(/\s+/)
            .filter(Boolean)
        const want = norm(text)
        const got = norm(transcript)
        let matched = 0
        const missed: string[] = []
        const used = new Set<number>()
        for (const w of want) {
          const idx = got.findIndex((g, i) => !used.has(i) && (g === w || (g.length > 2 && w.startsWith(g.slice(0, 2)))))
          if (idx >= 0) {
            used.add(idx)
            matched += 1
          } else missed.push(w)
        }
        const accuracy = want.length ? matched / want.length : 0
        let score = Math.round(accuracy * 100)
        if (!transcript && hasAudio) score = 68
        if (!transcript && !hasAudio) score = 60
        score = Math.max(0, Math.min(100, score))

        let feedback = '说得不错，继续加油！'
        if (!hasAudio && !transcript) feedback = '这次是听读参与，很棒！下次可以试试对着麦克风说出来。'
        else if (!transcript && hasAudio) feedback = '听到你的声音啦！再说清楚一点点会更好。'
        else if (score >= 90) feedback = `太棒了！「${text}」说得很清楚。`
        else if (score >= 70) feedback = missed.length ? `不错！还可以再练：${missed.slice(0, 3).join(', ')}` : '说得很好！'
        else feedback = missed.length ? `加油！试试把这些词说完整：${missed.slice(0, 3).join(', ')}` : `再跟读一次「${text}」。`

        const hasTencent = !!(process.env.TENCENT_SECRET_ID && process.env.TENCENT_SECRET_KEY)
        res.setHeader('Content-Type', 'application/json')
        res.end(
          JSON.stringify({
            ok: true,
            mode: hasTencent ? 'tencent-ready' : 'local',
            mock: !hasTencent,
            provider: hasTencent ? 'tencent-soe-pending' : 'local-vite',
            score,
            accuracy: Math.round(accuracy * 100),
            fluency: durationSec && durationSec > 0 ? 80 : 70,
            completeness: Math.round(accuracy * 100),
            transcript,
            matched: want.filter((w) => !missed.includes(w)),
            missed,
            feedback,
            // 有密钥时：此处应改为真实智聆调用；当前仍返回本地完整评测，避免孩子看到 POC 字样
            note: hasTencent ? '检测到腾讯云密钥环境变量，可继续接线 SOE' : undefined,
          }),
        )
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  // Load server-only secrets for BFF (not exposed as VITE_*)
  const env = loadEnv(mode, process.cwd(), '')
  for (const [k, v] of Object.entries(env)) {
    if (!process.env[k]) process.env[k] = v
  }

  return {
  plugins: [vue(), speechPocApi(), platformBffPlugin()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    host: true,
    proxy: {
      // SaaS 中台公开 API（Nest :3100）— 事件走 /api/platform/events BFF
      '/platform-api': {
        target: 'http://127.0.0.1:3100',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/platform-api/, '/api/v1'),
      },
      // 歌曲工厂（Flask :8790）— 后台新建 + 独立学习页
      '/sf': {
        target: 'http://127.0.0.1:8790',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/sf/, '') || '/',
      },
      // Book Dash 开源绘本（HTML + 插画）
      '/bookdash-books': {
        target: 'https://bookdash.github.io',
        changeOrigin: true,
        secure: true,
      },
      // Storybooks Canada / African Storybook（真图 + 真人按页 MP3）
      '/storybooks': {
        target: 'https://www.storybookscanada.ca',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/storybooks/, '') || '/',
      },
    },
  },
}
})
