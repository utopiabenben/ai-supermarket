import {
  storybooksAssetUrl,
  storybooksById,
  storybooksContentId,
  storybooksPageAudioUrl,
  storybooksPageHtmlUrl,
  type StorybooksMeta,
} from './catalog'

export type StoryPage = {
  page: number
  text: string
  imageHint?: string
  imageUrl: string
  audioUrl: string
  hotspotWords: string[]
}

export type StoryBookContent = {
  contentId: string
  title: string
  subtitle: string
  author: string
  illustrator: string
  source: string
  license: string
  levelId: string
  theme: string
  coverUrl: string
  pages: StoryPage[]
  quiz: {
    questionId: string
    prompt: string
    options: string[]
    correctIndex: number
  }
}

function stripTags(html: string) {
  return html
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&rsquo;/gi, "'")
    .replace(/&lsquo;/gi, "'")
    .replace(/&rdquo;/gi, '"')
    .replace(/&ldquo;/gi, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

export function parseStorybooksHtml(html: string, id: string): StoryPage[] {
  const blocks = [
    ...html.matchAll(/id="text(\d+)"([\s\S]*?)(?=id="text\d+"|<hr>\s*<div id="footer"|$)/gi),
  ]
  const pages: StoryPage[] = []

  for (const m of blocks) {
    const num = Number(m[1])
    const chunk = m[2] || ''
    const img = chunk.match(/src="(\/images\/[^"]+\.jpg)"/i)
    const alt = chunk.match(/alt="([^"]*)"/i)?.[1] || ''
    const textMatch =
      chunk.match(/level\d+-txt def"><h3>\s*([\s\S]*?)\s*<\/h3>/i) ||
      chunk.match(/<h1[^>]*>\s*<span class="def">\s*([\s\S]*?)\s*<\/span>/i) ||
      chunk.match(/class="def">\s*([\s\S]*?)\s*<\/span>/i)
    const text = stripTags(textMatch?.[1] || '')
    if (!img && !text) continue

    const nn = String(num).padStart(2, '0')
    const imagePath = img ? img[1] : `/images/${id}/${nn}.jpg`
    const hotspotWords = text
      .split(/\s+/)
      .map((w) => w.replace(/[^a-zA-Z']/g, ''))
      .filter((w) => w.length >= 3)
      .filter((w, i, arr) => arr.indexOf(w) === i)
      .slice(0, 8)

    pages.push({
      page: num,
      text: text || alt || '…',
      imageHint: alt,
      imageUrl: storybooksAssetUrl(imagePath),
      audioUrl: storybooksPageAudioUrl(id, num),
      hotspotWords,
    })
  }

  if (!pages.length) {
    const imgs = [...html.matchAll(/src="(\/images\/\d+\/(\d+)\.jpg)"/gi)]
    for (const im of imgs) {
      const num = Number(im[2])
      pages.push({
        page: num,
        text: '…',
        imageUrl: storybooksAssetUrl(im[1]),
        audioUrl: storybooksPageAudioUrl(id, num),
        hotspotWords: [],
      })
    }
    pages.sort((a, b) => a.page - b.page)
  }

  return pages
    .filter((p) => p.page > 0)
    .sort((a, b) => a.page - b.page)
    .map((p, i) => ({ ...p, page: i + 1 }))
}

function buildQuiz(meta: StorybooksMeta, pages: StoryPage[]) {
  const sample = pages.map((p) => p.text).find((t) => /[a-zA-Z]{3,}/.test(t)) || meta.title
  const word =
    sample
      .split(/\s+/)
      .map((w) => w.replace(/[^a-zA-Z']/g, ''))
      .find((w) => w.length >= 4) || meta.title.split(/\s+/)[0]
  return {
    questionId: `sb_quiz_${meta.id}`,
    prompt: '故事里出现过哪个词？（听读后选）',
    options: [word, 'spaceship', 'broccoli'],
    correctIndex: 0,
  }
}

function fetchText(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    uni.request({
      url,
      method: 'GET',
      timeout: 20000,
      success: (res) => {
        if ((res.statusCode || 0) >= 200 && (res.statusCode || 0) < 300) {
          resolve(typeof res.data === 'string' ? res.data : String(res.data ?? ''))
        } else reject(new Error(`绘本加载失败（${res.statusCode}）`))
      },
      fail: (e) => reject(new Error(e.errMsg || '绘本网络错误')),
    })
  })
}

export async function loadStorybook(id: string): Promise<{
  meta: StorybooksMeta
  book: StoryBookContent
}> {
  const meta = storybooksById(id)
  if (!meta) throw new Error(`未收录的有声绘本：${id}`)

  const html = await fetchText(storybooksPageHtmlUrl(id))
  const pages = parseStorybooksHtml(html, id)
  if (!pages.length) throw new Error('有声绘本页解析为空')

  const readerMatch = html.match(/Read by[\s\S]{0,120}?<p[^>]*>\s*([^<]+)/i)
  const reader = stripTags(readerMatch?.[1] || meta.reader)

  const book: StoryBookContent = {
    contentId: storybooksContentId(id),
    title: meta.title,
    subtitle: meta.description,
    author: meta.author,
    illustrator: meta.illustrator,
    source: `Storybooks Canada · Read by ${reader}`,
    license: `${meta.license} · storybookscanada.ca / African Storybook`,
    levelId: meta.levelId,
    theme: meta.theme,
    coverUrl: storybooksAssetUrl(`/images/${id}/01.jpg`),
    pages,
    quiz: buildQuiz(meta, pages),
  }

  return { meta: { ...meta, reader }, book }
}
