/* Family Makes Me Happy — 增强学习页
 * 跟曲字幕：标准 LRC 时间轴（Whisper 词级对齐），做法对齐 GitHub rabbit-lyrics / js-lyrics
 * 下方歌词：词汇跟读，不跟曲滚动
 */

/** 教学跟读歌词（点词/整句朗读；不全都等于原曲唱词） */
const LYRICS = [
  { en: 'My family is happy, come and see,', zh: '我的家很快乐，快来看看吧，', keys: ['family'] },
  { en: 'My mother and father take care of me.', zh: '爸爸妈妈把我照顾得好好的。', keys: ['mother', 'father'] },
  { en: 'My mum says hello, my dad says hi,', zh: '妈妈说「你好」，爸爸说「嗨」，', keys: ['mum', 'dad'] },
  { en: 'My sister and brother wave to the sky.', zh: '兄弟姐妹朝着天空挥挥手。', keys: ['sister', 'brother'] },
  { en: 'My grandpa tells stories, my grandma sings,', zh: '爷爷讲故事，奶奶唱着歌，', keys: ['grandpa', 'grandma'] },
  { en: 'My grandfather smiles at the wonderful things.', zh: '祖父对着这些美好的事微笑。', keys: ['grandfather'] },
  { en: 'My grandmother dances, my uncle says,', zh: '祖母跳起舞，叔叔开口说，', keys: ['grandmother', 'uncle'] },
  { en: "Let's have some fun on our family days!", zh: '家庭相聚的日子，一起玩个痛快！', keys: ['family'] },
  { en: 'My aunt and cousin come to play,', zh: '阿姨和表亲来家里玩，', keys: ['aunt', 'cousin'] },
  { en: 'My daughter laughs throughout the day.', zh: '女儿一整天都笑个不停。', keys: ['daughter'] },
  { en: 'A husband and wife walk side by side,', zh: '丈夫和妻子肩并肩地走，', keys: ['husband', 'wife'] },
  { en: 'A couple of friends enjoy the ride.', zh: '几位朋友一路都很开心。', keys: ['couple'] },
  { en: 'A twin and a sister, two smiles so bright,', zh: '双胞胎和姐妹，两张笑脸亮晶晶，', keys: ['twin', 'sister'] },
  { en: 'Every relative feels just right.', zh: '每一位亲人都在，感觉刚刚好。', keys: ['relative'] },
  { en: 'Our relationship grows every day,', zh: '我们的感情一天比一天深，', keys: ['relationship'] },
  { en: 'Our relation brings us close this way.', zh: '这份亲情让我们如此贴近。', keys: ['relation'] },
  { en: 'Family, family, one big team,', zh: '一家人，一家人，一个大家庭，', keys: ['Family', 'family'] },
  { en: 'Living together, sharing a dream!', zh: '住在一起，分享同一个梦想！', keys: [] },
  { en: 'Love one another, laugh and play,', zh: '彼此关爱，又笑又闹，', keys: [] },
  { en: 'Our happy family every day!', zh: '我们快乐的一家，天天都这样！', keys: ['family'] },
  { en: 'I wake up early, I live at home,', zh: '我早早醒来，我住在家里，', keys: ['wake', 'live', 'home'] },
  { en: "I never feel lonely when I'm not alone.", zh: '有人陪着，就从不觉得孤单。', keys: [] },
  { en: 'I wash my face and clean my room,', zh: '我洗洗脸，把房间收拾干净，', keys: ['wash', 'clean'] },
  { en: 'A lively morning begins to bloom.', zh: '热闹的早晨就这样开始了。', keys: ['lively'] },
  { en: 'I do my housework, I take a bath,', zh: '我做完家务，再洗个澡，', keys: ['housework', 'bath'] },
  { en: 'Then breakfast is ready along my path.', zh: '一转身，早餐已经准备好了。', keys: ['breakfast'] },
  { en: 'I sleep at night when the stars appear,', zh: '夜里星星出来时我入睡，', keys: ['sleep'] },
  { en: "I'm asleep and dreaming without a fear.", zh: '安心地睡着，做着甜甜的梦。', keys: ['asleep'] },
  { en: "Don't make your room dirty today,", zh: '今天别把房间弄脏啦，', keys: ['dirty'] },
  { en: 'Keep everything clean along the way.', zh: '一路上都保持干干净净。', keys: ['clean'] },
  { en: "The bell will ring, it's time to go,", zh: '铃儿一响，该出门啦，', keys: ['ring'] },
  { en: "The key is ready, let's say hello!", zh: '钥匙拿好，去问声好吧！', keys: ['key'] },
  { en: 'The picture is clear, the sunshine is bright,', zh: '画面清清爽爽，阳光亮堂堂，', keys: ['clear'] },
  { en: "Grandma is smiling, everything's right!", zh: '奶奶笑着，一切都那么美好！', keys: ['Grandma'] },
]

/**
 * 原曲真唱 LRC（Whisper base.en 词级时间戳对齐）
 * 与 GitHub lrc-audio-player / rabbit-lyrics / js-lyrics 同一思路：
 * 每句有绝对开始时间，用 currentTime 二分查找当前句。
 */
const SUNG = [
  { time: 8.04, en: "My family is happy, come and see,", zh: "我的家很快乐，快来看看吧，", words: [{ t: 8.04, e: 9.24, text: "My" }, { t: 9.24, e: 10.44, text: "family" }, { t: 10.44, e: 11.04, text: "is" }, { t: 11.04, e: 11.46, text: "happy," }, { t: 11.46, e: 12.62, text: "come" }, { t: 12.62, e: 13.24, text: "and" }, { t: 13.24, e: 13.68, text: "see," }] },
  { time: 13.68, en: "My mother and father take care of me.", zh: "爸爸妈妈把我照顾得好好的。", words: [{ t: 13.68, e: 14.64, text: "My" }, { t: 14.64, e: 15.24, text: "mother" }, { t: 15.24, e: 15.78, text: "and" }, { t: 15.78, e: 16.42, text: "father" }, { t: 16.42, e: 17.04, text: "take" }, { t: 17.04, e: 17.58, text: "care" }, { t: 17.58, e: 18.06, text: "of" }, { t: 18.06, e: 18.42, text: "me." }] },
  { time: 18.42, en: "My mum says hello, my dad says hi,", zh: "妈妈说「你好」，爸爸说「嗨」，", words: [{ t: 18.42, e: 19.46, text: "My" }, { t: 19.34, e: 19.79, text: "mum" }, { t: 19.7, e: 20.12, text: "says" }, { t: 20.12, e: 20.76, text: "hello," }, { t: 20.76, e: 21.78, text: "my" }, { t: 21.78, e: 22.2, text: "dad" }, { t: 22.2, e: 22.7, text: "says" }, { t: 22.7, e: 23.34, text: "hi," }] },
  { time: 23.34, en: "My sister and brother wave to the sky.", zh: "兄弟姐妹朝着天空挥挥手。", words: [{ t: 23.34, e: 24.18, text: "My" }, { t: 24.18, e: 24.72, text: "sister" }, { t: 24.72, e: 25.42, text: "and" }, { t: 25.42, e: 25.88, text: "brother" }, { t: 25.88, e: 26.96, text: "wave" }, { t: 26.96, e: 27.46, text: "to" }, { t: 27.46, e: 27.66, text: "the" }, { t: 27.66, e: 28.0, text: "sky." }] },
  { time: 28.0, en: "Come along, come along, gather near,", zh: "来吧来吧，大家聚过来，", words: [{ t: 28.0, e: 28.76, text: "Come" }, { t: 28.76, e: 29.22, text: "along," }, { t: 29.22, e: 29.92, text: "come" }, { t: 30.1, e: 30.42, text: "along," }, { t: 31.15, e: 31.6, text: "gather" }, { t: 31.85, e: 32.19, text: "near," }] },
  { time: 32.2, en: "There's a place for everyone right here.", zh: "这里人人都有位置。", words: [{ t: 32.2, e: 33.72, text: "There's" }, { t: 33.72, e: 33.84, text: "a" }, { t: 33.84, e: 34.28, text: "place" }, { t: 34.28, e: 35.04, text: "for" }, { t: 35.04, e: 35.48, text: "everyone" }, { t: 35.48, e: 36.12, text: "right" }, { t: 36.12, e: 36.72, text: "here." }] },
  { time: 36.72, en: "Laugh together, sing together all day long,", zh: "整天一起笑、一起唱，", words: [{ t: 37.16, e: 37.61, text: "Laugh" }, { t: 38.3, e: 38.74, text: "together," }, { t: 38.74, e: 39.46, text: "sing" }, { t: 39.46, e: 40.04, text: "together" }, { t: 40.46, e: 40.68, text: "all" }, { t: 40.68, e: 41.0, text: "day" }, { t: 41.0, e: 42.84, text: "long," }] },
  { time: 42.84, en: "Family makes a happy little song.", zh: "家庭奏出快乐的小曲。", words: [{ t: 42.84, e: 43.74, text: "Family" }, { t: 43.74, e: 44.3, text: "makes" }, { t: 44.3, e: 44.58, text: "a" }, { t: 44.58, e: 44.96, text: "happy" }, { t: 44.96, e: 45.56, text: "little" }, { t: 45.56, e: 46.22, text: "song." }] },
  { time: 46.22, en: "My grandpa tells stories, my grandma sings,", zh: "爷爷讲故事，奶奶唱着歌，", words: [{ t: 46.22, e: 48.14, text: "My" }, { t: 48.14, e: 48.74, text: "grandpa" }, { t: 48.74, e: 49.26, text: "tells" }, { t: 49.26, e: 49.98, text: "stories," }, { t: 50.38, e: 50.56, text: "my" }, { t: 50.56, e: 51.1, text: "grandma" }, { t: 51.1, e: 51.88, text: "sings," }] },
  { time: 51.88, en: "My grandfather smiles at the wonderful things.", zh: "祖父对着这些美好的事微笑。", words: [{ t: 51.88, e: 52.9, text: "My" }, { t: 52.9, e: 53.26, text: "grandfather" }, { t: 53.26, e: 54.2, text: "smiles" }, { t: 54.2, e: 55.02, text: "at" }, { t: 55.02, e: 55.28, text: "the" }, { t: 55.28, e: 55.96, text: "wonderful" }, { t: 55.96, e: 56.58, text: "things." }] },
  { time: 56.58, en: "My grandmother dances, my uncle says,", zh: "祖母跳起舞，叔叔开口说，", words: [{ t: 56.58, e: 57.7, text: "My" }, { t: 57.7, e: 58.76, text: "grandmother" }, { t: 58.76, e: 59.1, text: "dances," }, { t: 59.1, e: 59.98, text: "my" }, { t: 59.98, e: 60.56, text: "uncle" }, { t: 60.56, e: 61.32, text: "says," }] },
  { time: 61.32, en: "Let's have some fun on our family days!", zh: "家庭相聚的日子，一起玩个痛快！", words: [{ t: 61.32, e: 62.94, text: "Let's" }, { t: 62.94, e: 63.38, text: "have" }, { t: 63.38, e: 63.64, text: "some" }, { t: 63.64, e: 64.02, text: "fun" }, { t: 64.02, e: 64.56, text: "on" }, { t: 64.56, e: 64.8, text: "our" }, { t: 64.8, e: 65.64, text: "family" }, { t: 65.64, e: 66.24, text: "days!" }] },
  { time: 66.24, en: "Come along, come along, gather near,", zh: "来吧来吧，大家聚过来，", words: [{ t: 66.24, e: 67.02, text: "Come" }, { t: 67.02, e: 67.46, text: "along," }, { t: 67.46, e: 68.16, text: "come" }, { t: 68.16, e: 68.82, text: "along," }, { t: 69.1, e: 69.42, text: "gather" }, { t: 69.42, e: 70.04, text: "near," }] },
  { time: 70.58, en: "There's a place for everyone right here.", zh: "这里人人都有位置。", words: [{ t: 70.58, e: 71.94, text: "There's" }, { t: 71.94, e: 72.04, text: "a" }, { t: 72.04, e: 72.6, text: "place" }, { t: 72.6, e: 73.24, text: "for" }, { t: 73.24, e: 74.0, text: "everyone" }, { t: 74.0, e: 74.36, text: "right" }, { t: 74.36, e: 75.1, text: "here." }] },
  { time: 75.1, en: "Laugh together, sing together all day long,", zh: "整天一起笑、一起唱，", words: [{ t: 75.53, e: 75.98, text: "Laugh" }, { t: 76.48, e: 76.98, text: "together," }, { t: 77.44, e: 77.68, text: "sing" }, { t: 77.68, e: 78.22, text: "together" }, { t: 78.22, e: 78.92, text: "all" }, { t: 78.92, e: 79.22, text: "day" }, { t: 79.22, e: 81.06, text: "long," }] },
  { time: 81.06, en: "Family makes a happy little song.", zh: "家庭奏出快乐的小曲。", words: [{ t: 81.06, e: 81.92, text: "Family" }, { t: 81.92, e: 82.56, text: "makes" }, { t: 82.56, e: 82.78, text: "a" }, { t: 82.78, e: 83.2, text: "happy" }, { t: 83.2, e: 83.8, text: "little" }, { t: 83.8, e: 84.2, text: "song." }] },
  { time: 85.96, en: "We set the table, pass the peas,", zh: "我们摆好桌子，把豌豆传一传，", words: [{ t: 85.96, e: 86.94, text: "We" }, { t: 86.94, e: 87.24, text: "set" }, { t: 87.24, e: 87.5, text: "the" }, { t: 87.5, e: 88.08, text: "table," }, { t: 88.5, e: 89.42, text: "pass" }, { t: 89.42, e: 89.92, text: "the" }, { t: 90.83, e: 91.19, text: "peas," }] },
  { time: 91.2, en: "Tell our favorite jokes with ease,", zh: "轻松讲起最爱的笑话，", words: [{ t: 91.2, e: 91.74, text: "Tell" }, { t: 91.74, e: 92.22, text: "our" }, { t: 92.22, e: 92.8, text: "favorite" }, { t: 92.8, e: 93.82, text: "jokes" }, { t: 93.82, e: 94.48, text: "with" }, { t: 94.48, e: 95.16, text: "ease," }] },
  { time: 96.2, en: "Cousins come and join the game,", zh: "表亲们也来加入游戏，", words: [{ t: 96.61, e: 97.06, text: "Cousins" }, { t: 97.16, e: 97.46, text: "come" }, { t: 97.46, e: 98.18, text: "and" }, { t: 98.18, e: 98.7, text: "join" }, { t: 98.7, e: 99.38, text: "the" }, { t: 99.38, e: 100.0, text: "game," }] },
  { time: 101.09, en: "Every visit feels the same.", zh: "每次相聚感觉都一样好。", words: [{ t: 101.09, e: 101.58, text: "Every" }, { t: 101.58, e: 102.22, text: "visit" }, { t: 102.22, e: 103.56, text: "feels" }, { t: 103.56, e: 104.18, text: "the" }, { t: 104.18, e: 104.92, text: "same." }] },
  { time: 104.92, en: "Big ones, little ones side by side,", zh: "大的小的肩并肩，", words: [{ t: 104.92, e: 105.7, text: "Big" }, { t: 105.7, e: 105.98, text: "ones," }, { t: 106.14, e: 106.38, text: "little" }, { t: 106.38, e: 106.6, text: "ones" }, { t: 106.6, e: 106.92, text: "side" }, { t: 106.92, e: 107.18, text: "by" }, { t: 107.18, e: 107.82, text: "side," }] },
  { time: 107.82, en: "Every hand is welcome in the circle wide.", zh: "圆圈里欢迎每一双手。", words: [{ t: 107.82, e: 108.18, text: "Every" }, { t: 108.18, e: 108.4, text: "hand" }, { t: 108.4, e: 108.52, text: "is" }, { t: 108.52, e: 108.74, text: "welcome" }, { t: 108.74, e: 108.98, text: "in" }, { t: 108.98, e: 109.08, text: "the" }, { t: 109.08, e: 109.3, text: "circle" }, { t: 109.3, e: 110.1, text: "wide." }] },
  { time: 110.1, en: "If you're near or far away,", zh: "无论你在近处还是远方，", words: [{ t: 110.1, e: 110.46, text: "If" }, { t: 110.46, e: 110.8, text: "you're" }, { t: 110.8, e: 111.0, text: "near" }, { t: 111.0, e: 111.36, text: "or" }, { t: 111.36, e: 111.66, text: "far" }, { t: 111.66, e: 112.2, text: "away," }] },
  { time: 112.2, en: "You're in our hearts on family day.", zh: "家庭日你都在我们心里。", words: [{ t: 112.2, e: 112.62, text: "You're" }, { t: 112.62, e: 112.86, text: "in" }, { t: 112.86, e: 113.04, text: "our" }, { t: 113.04, e: 113.52, text: "hearts" }, { t: 113.52, e: 113.78, text: "on" }, { t: 113.78, e: 114.26, text: "family" }, { t: 114.26, e: 114.48, text: "day." }] },
  { time: 114.48, en: "Come along, come along, gather near,", zh: "来吧来吧，大家聚过来，", words: [{ t: 114.48, e: 114.82, text: "Come" }, { t: 114.82, e: 115.02, text: "along," }, { t: 115.02, e: 115.86, text: "come" }, { t: 115.86, e: 116.46, text: "along," }, { t: 116.64, e: 117.12, text: "gather" }, { t: 117.12, e: 117.64, text: "near," }] },
  { time: 118.2, en: "There's a place for everyone right here.", zh: "这里人人都有位置。", words: [{ t: 118.2, e: 119.56, text: "There's" }, { t: 119.56, e: 119.7, text: "a" }, { t: 119.7, e: 120.18, text: "place" }, { t: 120.18, e: 120.92, text: "for" }, { t: 120.92, e: 121.68, text: "everyone" }, { t: 121.68, e: 121.98, text: "right" }, { t: 121.98, e: 122.58, text: "here." }] },
  { time: 123.2, en: "Laugh together, sing together all day long,", zh: "整天一起笑、一起唱，", words: [{ t: 123.62, e: 124.07, text: "Laugh" }, { t: 124.1, e: 124.58, text: "together," }, { t: 125.06, e: 125.3, text: "sing" }, { t: 125.3, e: 125.86, text: "together" }, { t: 125.86, e: 126.52, text: "all" }, { t: 126.52, e: 126.84, text: "day" }, { t: 126.84, e: 128.22, text: "long," }] },
  { time: 129.02, en: "Family makes a happy little song.", zh: "家庭奏出快乐的小曲。", words: [{ t: 129.02, e: 129.5, text: "Family" }, { t: 129.5, e: 130.14, text: "makes" }, { t: 130.14, e: 130.38, text: "a" }, { t: 130.38, e: 130.78, text: "happy" }, { t: 130.78, e: 131.28, text: "little" }, { t: 131.28, e: 131.8, text: "song." }] },
  { time: 132.96, en: "My family is happy, come and see,", zh: "我的家很快乐，快来看看吧，", words: [{ t: 132.96, e: 133.92, text: "My" }, { t: 133.92, e: 134.52, text: "family" }, { t: 134.52, e: 135.1, text: "is" }, { t: 135.1, e: 135.58, text: "happy," }, { t: 136.3, e: 136.74, text: "come" }, { t: 136.74, e: 137.38, text: "and" }, { t: 137.38, e: 137.88, text: "see," }] },
  { time: 137.88, en: "There's love for you and love for me.", zh: "有给你的爱，也有给我的爱。", words: [{ t: 137.88, e: 139.6, text: "There's" }, { t: 139.6, e: 139.94, text: "love" }, { t: 139.94, e: 140.66, text: "for" }, { t: 140.66, e: 141.2, text: "you" }, { t: 141.2, e: 141.94, text: "and" }, { t: 141.94, e: 142.52, text: "love" }, { t: 142.52, e: 143.6, text: "for" }, { t: 143.6, e: 144.32, text: "me." }] },
]

const audio = document.getElementById('song')
const backing = document.getElementById('backing')
const playBtn = document.getElementById('playBtn')
const timeLabel = document.getElementById('timeLabel')
const progressBar = document.getElementById('progressBar')
const lyricsBox = document.getElementById('lyrics')
const nowEn = document.getElementById('nowEn')
const nowZh = document.getElementById('nowZh')
const nowIdx = document.getElementById('nowIdx')
const modeLabel = document.getElementById('modeLabel')
const calVal = document.getElementById('calVal')
const speedSelect = document.getElementById('speedSelect')
const shareUrlInput = document.getElementById('shareUrl')
const dubStatus = document.getElementById('dubStatus')
const dubAudio = document.getElementById('dubAudio')

let calib = 0
let sungCur = -1
let wordCur = -1
let mode = 'idle' // idle | song | read
let reading = false
let readTimer = null
let rafId = 0
let mediaRecorder = null
let dubChunks = []
let dubBlob = null
let dubStream = null
let dubbing = false
let dubExporting = false
let dubRate = 1

function fmt(s) {
  if (!isFinite(s) || s < 0) s = 0
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
}

/** 配音时用伴奏时钟，听原曲时用原曲时钟 */
function clock() {
  return dubbing && backing ? backing : audio
}

function isDubRecording() {
  return !!(mediaRecorder && mediaRecorder.state === 'recording')
}

/** 二分：最后一个 time+calib <= t 的句子（js-lyrics / highlit 同款） */
function findSungIndex(t) {
  const x = t - calib
  let lo = 0
  let hi = SUNG.length - 1
  let found = -1
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    if (SUNG[mid].time <= x) {
      found = mid
      lo = mid + 1
    } else {
      hi = mid - 1
    }
  }
  return found
}

function showIdleCaption() {
  sungCur = -1
  wordCur = -1
  modeLabel.textContent = '待机'
  nowEn.textContent = '待播放'
  nowZh.textContent = '点右下角播放开始跟唱'
  nowIdx.textContent = `0 / ${SUNG.length}`
  clearReadHighlight()
}

function renderCaptionWords(L) {
  nowEn.innerHTML = ''
  const words = L.words || []
  if (!words.length) {
    nowEn.textContent = L.en
    return
  }
  words.forEach((w, wi) => {
    const span = document.createElement('span')
    span.className = 'kw'
    span.dataset.wi = String(wi)
    span.textContent = w.text
    nowEn.appendChild(span)
    if (wi < words.length - 1) nowEn.appendChild(document.createTextNode(' '))
  })
}

/** 当前句内：唱到哪个词就高亮哪个词 */
function findWordIndex(line, t) {
  const words = line?.words
  if (!words?.length) return -1
  const x = t - calib
  let found = -1
  for (let i = 0; i < words.length; i++) {
    if (words[i].t <= x) found = i
    else break
  }
  return found
}

function highlightCaptionWord(wi) {
  const nodes = nowEn.querySelectorAll('.kw')
  nodes.forEach((el, i) => {
    el.classList.toggle('on', i === wi)
    el.classList.toggle('done', wi >= 0 && i < wi)
  })
  const active = nowEn.querySelector('.kw.on')
  if (active && typeof active.scrollIntoView === 'function') {
    active.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
  }
}

/** 底部跟读区：尽量对齐当前唱词句，并高亮同词 */
function syncLyricsFocus(lineIdx, wordIdx) {
  if (mode !== 'song' || reading) return
  const L = SUNG[lineIdx]
  if (!L) {
    clearReadHighlight()
    return
  }
  const norm = (s) =>
    (s || '')
      .toLowerCase()
      .replace(/[^a-z'\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  const target = norm(L.en)
  let best = -1
  let bestScore = 0
  LYRICS.forEach((row, i) => {
    const a = norm(row.en)
    if (!a || !target) return
    let score = 0
    if (a === target) score = 100
    else if (a.includes(target.slice(0, 18)) || target.includes(a.slice(0, 18))) score = 70
    else {
      const aw = a.split(' ').filter(Boolean)
      const tw = target.split(' ').filter(Boolean)
      const hit = tw.filter((w) => aw.includes(w)).length
      score = (hit / Math.max(tw.length, 1)) * 50
    }
    if (score > bestScore) {
      bestScore = score
      best = i
    }
  })
  lyricsBox.querySelectorAll('.word.sing').forEach((n) => n.classList.remove('sing'))
  if (best < 0 || bestScore < 35) return
  highlightReadLine(best)
  const row = lyricsBox.querySelector(`.line[data-idx="${best}"]`)
  if (!row || wordIdx < 0) return
  const buttons = [...row.querySelectorAll('.word')]
  const curText = norm(L.words?.[wordIdx]?.text || '').replace(/\s+/g, '')
  // 优先按序号对齐；同词重复时再按文本兜底
  let hit = -1
  if (wordIdx < buttons.length && norm(buttons[wordIdx].textContent).replace(/\s+/g, '') === curText) {
    hit = wordIdx
  } else {
    hit = buttons.findIndex((btn) => norm(btn.textContent).replace(/\s+/g, '') === curText)
  }
  buttons.forEach((btn, bi) => btn.classList.toggle('sing', bi === hit && hit >= 0))
  const sing = row.querySelector('.word.sing')
  if (sing) {
    const boxRect = lyricsBox.getBoundingClientRect()
    const elRect = sing.getBoundingClientRect()
    const delta = elRect.top - boxRect.top - boxRect.height * 0.35
    if (Math.abs(delta) > 8) lyricsBox.scrollBy({ top: delta, behavior: 'smooth' })
  }
}

function showSung(i) {
  const c = clock()
  if (i < 0) {
    // 未开播：待播放；已开播但还在前奏：前奏中
    if (c.paused || c.currentTime < 0.05) {
      showIdleCaption()
    } else {
      sungCur = -1
      wordCur = -1
      nowEn.textContent = '♪ 前奏中…'
      nowZh.textContent = dubbing ? '伴奏中，准备开口唱' : '马上开始唱歌'
      nowIdx.textContent = `前奏 · 0 / ${SUNG.length}`
      clearReadHighlight()
    }
    return
  }
  i = Math.max(0, Math.min(SUNG.length - 1, i))
  const L = SUNG[i]
  if (i !== sungCur) {
    sungCur = i
    wordCur = -1
    renderCaptionWords(L)
    nowZh.textContent = L.zh
    nowIdx.textContent = `${i + 1} / ${SUNG.length}`
  }
  const wi = findWordIndex(L, c.currentTime)
  if (wi !== wordCur) {
    wordCur = wi
    highlightCaptionWord(wi)
    syncLyricsFocus(i, wi)
  }
}

function syncSung() {
  if (mode !== 'song') return
  const t = clock().currentTime
  const i = findSungIndex(t)
  showSung(i)
}

function tickSync() {
  refreshTime()
  syncSung()
  const c = clock()
  if (!c.paused && !c.ended) rafId = requestAnimationFrame(tickSync)
}

function startSyncLoop() {
  cancelAnimationFrame(rafId)
  rafId = requestAnimationFrame(tickSync)
}

function tokenize(en, keys = []) {
  const keySet = new Set(keys.map((k) => k.toLowerCase()))
  return en.split(/(\s+)/).map((part) => {
    if (/^\s+$/.test(part)) return { type: 'space', text: part }
    const clean = part.replace(/[^A-Za-z']/g, '')
    return {
      type: 'word',
      text: part,
      speak: clean || part,
      key: keySet.has(clean.toLowerCase()),
    }
  })
}

function preferVoice() {
  const voices = speechSynthesis.getVoices()
  return (
    voices.find((v) => /en-US/i.test(v.lang) && /samantha|jenny|aria|google us/i.test(v.name)) ||
    voices.find((v) => /en-GB/i.test(v.lang) && /female|siri|google/i.test(v.name)) ||
    voices.find((v) => /^en/i.test(v.lang)) ||
    null
  )
}

function speakText(text, opts = {}) {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) {
      resolve()
      return
    }
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'en-US'
    u.rate = opts.rate ?? 0.92
    u.pitch = opts.pitch ?? 1.05
    const v = preferVoice()
    if (v) u.voice = v
    let done = false
    const finish = () => {
      if (done) return
      done = true
      resolve()
    }
    u.onend = finish
    u.onerror = finish
    setTimeout(finish, Math.max(2500, text.length * 120))
    speechSynthesis.speak(u)
  })
}

function renderLyrics() {
  lyricsBox.innerHTML = ''
  LYRICS.forEach((L, i) => {
    const row = document.createElement('div')
    row.className = 'line'
    row.dataset.idx = String(i)
    const en = document.createElement('div')
    en.className = 'en'
    tokenize(L.en, L.keys).forEach((tok) => {
      if (tok.type === 'space') {
        en.appendChild(document.createTextNode(tok.text))
        return
      }
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'word' + (tok.key ? ' key' : '')
      btn.textContent = tok.text
      btn.title = '点击朗读这个单词'
      btn.addEventListener('click', (e) => {
        e.stopPropagation()
        document.querySelectorAll('.word.on').forEach((n) => n.classList.remove('on'))
        btn.classList.add('on')
        modeLabel.textContent = '单词朗读'
        speakText(tok.speak, { rate: 0.88 })
      })
      en.appendChild(btn)
    })
    const zh = document.createElement('div')
    zh.className = 'zh'
    zh.textContent = L.zh
    const acts = document.createElement('div')
    acts.className = 'acts'
    const readLine = document.createElement('button')
    readLine.type = 'button'
    readLine.className = 'btn secondary'
    readLine.textContent = '读整句'
    readLine.addEventListener('click', (e) => {
      e.stopPropagation()
      modeLabel.textContent = '整句朗读'
      speakText(L.en)
    })
    acts.append(readLine)
    row.append(en, zh, acts)
    lyricsBox.appendChild(row)
  })
}

function refreshTime() {
  const c = clock()
  const d = isFinite(c.duration) && c.duration > 0 ? c.duration : 150.0135
  timeLabel.textContent = `${fmt(c.currentTime)} / ${fmt(d)}`
  progressBar.style.width = `${(c.currentTime / d) * 100}%`
}

function setCalib(v) {
  calib = Math.max(-6, Math.min(6, Math.round(v * 4) / 4))
  calVal.textContent = calib === 0 ? '正好对齐' : `${calib < 0 ? '提前' : '延后'} ${Math.abs(calib)} 秒`
  try {
    localStorage.setItem('song01_calib_lrc', String(calib))
  } catch {}
  if (mode === 'song') syncSung()
}

function fitLyricsBoxHeight() {
  // 跟读区高度 = 当前位置到视口底，保持原先「占满下方」的高度感
  const top = lyricsBox.getBoundingClientRect().top
  const h = Math.max(280, Math.floor(window.innerHeight - top - 20))
  lyricsBox.style.maxHeight = `${h}px`
}

function highlightReadLine(i) {
  fitLyricsBoxHeight()
  lyricsBox.querySelectorAll('.line').forEach((el, k) => {
    el.classList.toggle('cur', k === i)
  })
  const active = lyricsBox.querySelector('.line.cur')
  if (!active) return
  // 只在跟读区内滚：当前句贴顶，上面已读句向上隐藏，不整页滚动
  const boxRect = lyricsBox.getBoundingClientRect()
  const elRect = active.getBoundingClientRect()
  const delta = elRect.top - boxRect.top - 6
  if (Math.abs(delta) > 2) {
    lyricsBox.scrollBy({ top: delta, behavior: 'smooth' })
  }
}

function clearReadHighlight() {
  lyricsBox.querySelectorAll('.line.cur').forEach((el) => el.classList.remove('cur'))
  lyricsBox.querySelectorAll('.word.sing').forEach((el) => el.classList.remove('sing'))
}

function stopRead() {
  reading = false
  clearTimeout(readTimer)
  speechSynthesis.cancel()
  clearReadHighlight()
  document.getElementById('readAllBtn').classList.remove('active')
  document.getElementById('readAllBtn').textContent = '逐句自动朗读'
  modeLabel.textContent = audio.paused ? '待机' : '跟曲字幕'
  mode = audio.paused ? 'idle' : 'song'
}

async function startReadAll(from = 0) {
  audio.pause()
  stopRead()
  reading = true
  mode = 'read'
  modeLabel.textContent = '逐句朗读'
  document.getElementById('readAllBtn').classList.add('active')
  document.getElementById('readAllBtn').textContent = '停止朗读'
  for (let i = from; i < LYRICS.length && reading; i++) {
    nowEn.textContent = LYRICS[i].en
    nowZh.textContent = LYRICS[i].zh
    nowIdx.textContent = `跟读 ${i + 1} / ${LYRICS.length}`
    highlightReadLine(i)
    await speakText(LYRICS[i].en)
    if (!reading) break
    await new Promise((r) => {
      readTimer = setTimeout(r, 280)
    })
  }
  stopRead()
}

async function startDub() {
  if (!backing || !backing.src) {
    dubStatus.textContent = '缺少伴奏文件，无法消原唱配音。'
    return
  }
  try {
    dubStream = await navigator.mediaDevices.getUserMedia({ audio: true })
  } catch {
    dubStatus.textContent = '未获得麦克风权限，无法配音。'
    return
  }
  if (reading) stopRead()
  // 停掉原唱，只放伴奏
  audio.pause()
  audio.currentTime = 0
  audio.volume = 1

  dubChunks = []
  dubBlob = null
  dubbing = true
  if (dubAudio) {
    dubAudio.style.display = 'none'
    dubAudio.removeAttribute('src')
  }
  mediaRecorder = new MediaRecorder(dubStream)
  mediaRecorder.ondataavailable = (e) => {
    if (e.data.size) dubChunks.push(e.data)
  }
  mediaRecorder.onstop = () => {
    dubBlob = new Blob(dubChunks, { type: 'audio/webm' })
    if (dubAudio) {
      dubAudio.src = URL.createObjectURL(dubBlob)
      dubAudio.style.display = 'block'
    }
    dubStatus.textContent = `配音完成（${Math.round(dubBlob.size / 1024)} KB）。可试听；下载为插画+字幕 MP4（你的歌声）。`
    document.getElementById('downloadDubBtn').disabled = false
    const makeBtn = document.getElementById('makeShareBtn')
    if (makeBtn) makeBtn.disabled = false
    dubStream?.getTracks().forEach((t) => t.stop())
  }
  mediaRecorder.start()

  dubRate = Number(speedSelect.value) || 1
  backing.playbackRate = dubRate
  backing.currentTime = 0
  backing.volume = 1
  mode = 'song'
  modeLabel.textContent = '配音跟唱中'
  showSung(-1)
  try {
    await backing.play()
  } catch (e) {
    dubStatus.textContent = '伴奏无法播放，请检查伴奏文件。'
    stopDub()
    return
  }
  mode = 'song'
  modeLabel.textContent = '配音跟唱中'
  startSyncLoop()
  syncSung()
  dubStatus.textContent = '正在录你的声音（原唱已消，只放伴奏）…上方唱到哪个词就亮哪个词，再点「结束配音」。'
  document.getElementById('dubBtn').textContent = '结束配音'
  document.getElementById('dubBtn').classList.add('danger')
  const meta = document.querySelector('.audio-meta span')
  if (meta) meta.textContent = '配音伴奏'
}

function stopDub() {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop()
  dubbing = false
  backing?.pause()
  if (backing) backing.currentTime = 0
  audio.pause()
  audio.volume = 1
  cancelAnimationFrame(rafId)
  document.getElementById('dubBtn').textContent = '开始配音'
  document.getElementById('dubBtn').classList.remove('danger')
  mode = 'idle'
  const meta = document.querySelector('.audio-meta span')
  if (meta) meta.textContent = '听歌曲'
  showIdleCaption()
}

function toggleDub() {
  if (mediaRecorder && mediaRecorder.state === 'recording') stopDub()
  else startDub()
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('插画加载失败'))
    img.src = src
  })
}

async function decodeAudioBlob(blobOrUrl) {
  const actx = new AudioContext()
  try {
    const ab =
      typeof blobOrUrl === 'string'
        ? await fetch(blobOrUrl).then((r) => {
            if (!r.ok) throw new Error('伴奏加载失败')
            return r.arrayBuffer()
          })
        : await blobOrUrl.arrayBuffer()
    return await actx.decodeAudioData(ab.slice(0))
  } finally {
    await actx.close().catch(() => {})
  }
}

async function mixVoiceAndBacking(voiceBuf, instBuf) {
  const sr = 44100
  const duration = Math.max(0.2, voiceBuf.duration)
  const frames = Math.ceil(duration * sr)
  const offline = new OfflineAudioContext(2, frames, sr)
  const voice = offline.createBufferSource()
  voice.buffer = voiceBuf
  const vg = offline.createGain()
  vg.gain.value = 1.2
  voice.connect(vg)
  vg.connect(offline.destination)

  const inst = offline.createBufferSource()
  inst.buffer = instBuf
  inst.playbackRate.value = dubRate || 1
  const ig = offline.createGain()
  ig.gain.value = 0.82
  inst.connect(ig)
  ig.connect(offline.destination)

  voice.start(0)
  inst.start(0)
  return offline.startRendering()
}

function drawCoverImage(ctx, img, W, H) {
  const ir = img.width / img.height
  const cr = W / H
  let dw
  let dh
  let dx
  let dy
  if (ir > cr) {
    dh = H
    dw = H * ir
    dx = (W - dw) / 2
    dy = 0
  } else {
    dw = W
    dh = W / ir
    dx = 0
    dy = (H - dh) / 2
  }
  ctx.drawImage(img, dx, dy, dw, dh)
}

function wrapCanvasText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/).filter(Boolean)
  if (!words.length) return ['']
  const lines = []
  let line = words[0]
  for (let i = 1; i < words.length; i++) {
    const test = `${line} ${words[i]}`
    if (ctx.measureText(test).width <= maxWidth) line = test
    else {
      lines.push(line)
      line = words[i]
    }
  }
  lines.push(line)
  return lines
}

function drawDubVideoFrame(ctx, img, t) {
  const W = ctx.canvas.width
  const H = ctx.canvas.height
  ctx.fillStyle = '#1a1408'
  ctx.fillRect(0, 0, W, H)
  drawCoverImage(ctx, img, W, H)

  const dockH = Math.round(H * 0.32)
  const grd = ctx.createLinearGradient(0, H - dockH, 0, H)
  grd.addColorStop(0, 'rgba(0,0,0,0)')
  grd.addColorStop(0.28, 'rgba(0,0,0,0.42)')
  grd.addColorStop(1, 'rgba(0,0,0,0.78)')
  ctx.fillStyle = grd
  ctx.fillRect(0, H - dockH, W, dockH)

  ctx.fillStyle = 'rgba(255,255,255,0.88)'
  ctx.font = `700 ${Math.round(W * 0.018)}px "PingFang SC", sans-serif`
  ctx.fillText('Family Makes Me Happy · 我的配音', Math.round(W * 0.04), H - dockH + Math.round(H * 0.055))

  const padX = Math.round(W * 0.04)
  const maxW = W - padX * 2
  const i = findSungIndex(t)
  let en = '♪ 前奏中…'
  let zh = '准备开口唱'
  let words = null
  let wi = -1
  if (i >= 0) {
    const L = SUNG[i]
    en = L.en
    zh = L.zh
    words = L.words || null
    wi = findWordIndex(L, t)
  }

  const enSize = Math.round(W * 0.036)
  const zhSize = Math.round(W * 0.022)
  const enY = H - Math.round(H * 0.145)
  ctx.font = `800 ${enSize}px "PingFang SC", sans-serif`
  ctx.textBaseline = 'alphabetic'

  if (words?.length) {
    // 词级高亮：按行排布
    const gap = Math.round(enSize * 0.28)
    let x = padX
    let y = enY
    const lineH = Math.round(enSize * 1.35)
    words.forEach((w, idx) => {
      const label = w.text
      ctx.font = `800 ${enSize}px "PingFang SC", sans-serif`
      const tw = ctx.measureText(label).width
      if (x + tw > padX + maxW && x > padX) {
        x = padX
        y += lineH
      }
      if (idx === wi) {
        const bh = Math.round(enSize * 1.15)
        const pad = Math.round(enSize * 0.12)
        ctx.fillStyle = '#fcc80d'
        ctx.beginPath()
        const rr = 8
        const bx = x - pad
        const by = y - enSize + Math.round(enSize * 0.18)
        const bw = tw + pad * 2
        ctx.moveTo(bx + rr, by)
        ctx.arcTo(bx + bw, by, bx + bw, by + bh, rr)
        ctx.arcTo(bx + bw, by + bh, bx, by + bh, rr)
        ctx.arcTo(bx, by + bh, bx, by, rr)
        ctx.arcTo(bx, by, bx + bw, by, rr)
        ctx.closePath()
        ctx.fill()
        ctx.fillStyle = '#1a1408'
      } else if (wi >= 0 && idx < wi) {
        ctx.fillStyle = 'rgba(255,255,255,0.95)'
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.72)'
      }
      ctx.fillText(label, x, y)
      x += tw + gap
    })
  } else {
    ctx.fillStyle = '#fff'
    const lines = wrapCanvasText(ctx, en, maxW).slice(0, 2)
    lines.forEach((line, li) => {
      ctx.fillText(line, padX, enY + li * Math.round(enSize * 1.25))
    })
  }

  ctx.fillStyle = 'rgba(255,255,255,0.88)'
  ctx.font = `600 ${zhSize}px "PingFang SC", sans-serif`
  ctx.fillText(zh, padX, H - Math.round(H * 0.055))
}

async function renderDubMp4ByWebCodecs(img, mixed) {
  if (!window.VideoEncoder || !window.AudioEncoder || !window.Mp4Muxer) {
    throw new Error('当前浏览器不支持 WebCodecs 导出 MP4')
  }
  const W = 1280
  const H = 720
  const fps = 30
  const duration = mixed.duration
  const totalFrames = Math.max(1, Math.ceil(duration * fps))
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d', { alpha: false })

  const muxer = new Mp4Muxer.Muxer({
    target: new Mp4Muxer.ArrayBufferTarget(),
    video: { codec: 'avc', width: W, height: H },
    audio: {
      codec: 'aac',
      numberOfChannels: mixed.numberOfChannels,
      sampleRate: mixed.sampleRate,
    },
    fastStart: 'in-memory',
    firstTimestampBehavior: 'offset',
  })

  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (e) => console.error(e),
  })
  videoEncoder.configure({
    codec: 'avc1.42001f',
    width: W,
    height: H,
    bitrate: 3_500_000,
    framerate: fps,
  })

  const audioEncoder = new AudioEncoder({
    output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
    error: (e) => console.error(e),
  })
  audioEncoder.configure({
    codec: 'mp4a.40.2',
    sampleRate: mixed.sampleRate,
    numberOfChannels: mixed.numberOfChannels,
    bitrate: 160_000,
  })

  // 音频
  const ch = mixed.numberOfChannels
  const sr = mixed.sampleRate
  const planars = Array.from({ length: ch }, (_, c) => mixed.getChannelData(c))
  const chunkFrames = 1024
  for (let offset = 0; offset < mixed.length; offset += chunkFrames) {
    const n = Math.min(chunkFrames, mixed.length - offset)
    const data = new Float32Array(n * ch)
    for (let i = 0; i < n; i++) {
      for (let c = 0; c < ch; c++) data[i * ch + c] = planars[c][offset + i]
    }
    const audioData = new AudioData({
      format: 'f32',
      sampleRate: sr,
      numberOfFrames: n,
      numberOfChannels: ch,
      timestamp: Math.round((offset / sr) * 1e6),
      data,
    })
    audioEncoder.encode(audioData)
    audioData.close()
  }
  await audioEncoder.flush()
  audioEncoder.close()

  // 视频帧
  for (let f = 0; f < totalFrames; f++) {
    const t = f / fps
    drawDubVideoFrame(ctx, img, t)
    const frame = new VideoFrame(canvas, {
      timestamp: Math.round((f / fps) * 1e6),
      duration: Math.round(1e6 / fps),
    })
    videoEncoder.encode(frame, { keyFrame: f % fps === 0 })
    frame.close()
    if (f % 12 === 0 || f === totalFrames - 1) {
      dubStatus.textContent = `正在合成配音视频… ${Math.min(99, Math.round(((f + 1) / totalFrames) * 100))}%`
      await new Promise((r) => setTimeout(r, 0))
    }
  }
  await videoEncoder.flush()
  videoEncoder.close()
  muxer.finalize()
  return new Blob([muxer.target.buffer], { type: 'video/mp4' })
}

async function renderDubMp4ByRecorder(img, mixed) {
  const W = 1280
  const H = 720
  const fps = 30
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d', { alpha: false })

  const actx = new AudioContext()
  const dest = actx.createMediaStreamDestination()
  const src = actx.createBufferSource()
  src.buffer = mixed
  src.connect(dest)

  const canvasStream = canvas.captureStream(fps)
  const stream = new MediaStream([
    ...canvasStream.getVideoTracks(),
    ...dest.stream.getAudioTracks(),
  ])
  const mime =
    [
      'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
      'video/mp4',
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
    ].find((t) => MediaRecorder.isTypeSupported(t)) || ''

  const chunks = []
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 3_500_000 } : undefined)
  rec.ondataavailable = (e) => {
    if (e.data?.size) chunks.push(e.data)
  }

  const done = new Promise((resolve, reject) => {
    rec.onstop = () => resolve()
    rec.onerror = () => reject(new Error('录制导出失败'))
  })

  await actx.resume()
  rec.start(200)
  src.start(0)

  const duration = mixed.duration
  const t0 = performance.now()
  await new Promise((resolve) => {
    const tick = () => {
      const t = Math.min(duration, (performance.now() - t0) / 1000)
      drawDubVideoFrame(ctx, img, t)
      dubStatus.textContent = `正在合成配音视频… ${Math.min(99, Math.round((t / duration) * 100))}%`
      if (t >= duration - 0.02) resolve()
      else requestAnimationFrame(tick)
    }
    tick()
  })

  await new Promise((r) => setTimeout(r, 120))
  if (rec.state !== 'inactive') rec.stop()
  src.stop()
  await done
  await actx.close().catch(() => {})
  stream.getTracks().forEach((t) => t.stop())

  const type = mime.startsWith('video/mp4') ? 'video/mp4' : chunks[0]?.type || 'video/webm'
  return new Blob(chunks, { type })
}

async function downloadDub() {
  if (!dubBlob || dubExporting) return
  const btn = document.getElementById('downloadDubBtn')
  dubExporting = true
  btn.disabled = true
  dubStatus.textContent = '正在合成配音视频（插画 + 字幕 + 伴奏 + 你的歌声）…'
  try {
    const img = await loadImage('assets/family_illustration.png')
    const voiceBuf = await decodeAudioBlob(dubBlob)
    const backingUrl = backing?.currentSrc || backing?.src || 'assets/FamilyMakesaHappyLittle-instrumental.m4a'
    const instBuf = await decodeAudioBlob(backingUrl)
    const mixed = await mixVoiceAndBacking(voiceBuf, instBuf)

    let blob
    let filename = 'FamilyMakesMeHappy-我的配音.mp4'
    try {
      blob = await renderDubMp4ByWebCodecs(img, mixed)
    } catch (err) {
      console.warn('WebCodecs MP4 失败，改用录制导出', err)
      blob = await renderDubMp4ByRecorder(img, mixed)
      if (!(blob.type || '').includes('mp4')) {
        filename = 'FamilyMakesMeHappy-我的配音.webm'
      }
    }

    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = filename
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 30_000)
    dubStatus.textContent =
      filename.endsWith('.mp4')
        ? `配音视频已下载（${Math.round(blob.size / 1024)} KB，插画+字幕+你的歌声）。`
        : `已下载视频，但当前浏览器只能导出 WebM。换 Safari/新版 Chrome 可得到 MP4。`
  } catch (e) {
    console.error(e)
    dubStatus.textContent = `合成失败：${e?.message || e}`
  } finally {
    dubExporting = false
    btn.disabled = false
  }
}

function buildQr(text) {
  const box = document.getElementById('qrcode')
  box.innerHTML = ''
  if (typeof qrcode !== 'function') {
    box.textContent = '二维码库未加载'
    return
  }
  const qr = qrcode(0, 'M')
  qr.addData(text)
  qr.make()
  box.innerHTML = qr.createImgTag(4, 8)
}

async function makeShareCard() {
  const url = (shareUrlInput.value || location.href).trim()
  buildQr(url)
  const canvas = document.getElementById('shareCard')
  const ctx = canvas.getContext('2d')
  const W = 720
  const H = 1080
  canvas.width = W
  canvas.height = H

  const grd = ctx.createLinearGradient(0, 0, 0, H)
  grd.addColorStop(0, '#fff8e8')
  grd.addColorStop(1, '#e7f5ff')
  ctx.fillStyle = grd
  ctx.fillRect(0, 0, W, H)

  ctx.fillStyle = '#1b96d5'
  ctx.font = 'bold 42px PingFang SC, sans-serif'
  ctx.fillText('Family Makes Me Happy', 48, 90)
  ctx.fillStyle = '#df3a26'
  ctx.font = 'bold 30px PingFang SC, sans-serif'
  ctx.fillText('快乐的一家 · 我的配音', 48, 140)

  try {
    const img = await new Promise((resolve, reject) => {
      const im = new Image()
      im.onload = () => resolve(im)
      im.onerror = reject
      im.src = 'assets/family_illustration.png'
    })
    const iw = W - 96
    const ih = (img.height / img.width) * iw
    ctx.drawImage(img, 48, 180, iw, Math.min(ih, 420))
  } catch {
    ctx.fillStyle = '#f6e9d6'
    ctx.fillRect(48, 180, W - 96, 320)
  }

  ctx.fillStyle = '#2b3138'
  ctx.font = '22px PingFang SC, sans-serif'
  ctx.fillText(dubBlob ? '已完成配音，扫码打开学习页一起听' : '扫码打开学习页 · 听读唱练', 48, 640)
  ctx.fillStyle = '#7a848d'
  ctx.font = '18px PingFang SC, sans-serif'
  const lines = wrapText(ctx, url, W - 96)
  lines.slice(0, 3).forEach((line, i) => ctx.fillText(line, 48, 680 + i * 28))

  const qrImg = document.querySelector('#qrcode img')
  if (qrImg) {
    await new Promise((r) => {
      if (qrImg.complete) r()
      else qrImg.onload = r
    })
    ctx.fillStyle = '#fff'
    ctx.fillRect(W - 48 - 220, H - 48 - 240, 220, 220)
    ctx.drawImage(qrImg, W - 48 - 204, H - 48 - 224, 188, 188)
  }

  ctx.fillStyle = '#8a6a00'
  ctx.font = '16px PingFang SC, sans-serif'
  ctx.fillText('微信朋友圈：长按保存本分享卡后发布', 48, H - 48)

  document.getElementById('downloadCardBtn').disabled = false
  dubStatus.textContent = '分享卡已生成。可下载分享卡发朋友圈；二维码指向上方链接。'
}

function wrapText(ctx, text, maxWidth) {
  const out = []
  let line = ''
  for (const ch of text) {
    const test = line + ch
    if (ctx.measureText(test).width > maxWidth) {
      out.push(line)
      line = ch
    } else line = test
  }
  if (line) out.push(line)
  return out
}

function downloadCard() {
  const canvas = document.getElementById('shareCard')
  const a = document.createElement('a')
  a.href = canvas.toDataURL('image/png')
  a.download = '快乐的一家-分享卡.png'
  a.click()
}

function copyShareText() {
  const url = (shareUrlInput.value || location.href).trim()
  const text = `我在学《Family Makes Me Happy｜快乐的一家》，还录了配音！一起听读唱：${url}`
  navigator.clipboard?.writeText(text)
  dubStatus.textContent = '分享文案已复制。'
}

playBtn.addEventListener('click', () => {
  const c = clock()
  if (c.paused) c.play().catch(() => {})
  else c.pause()
})

function onMediaPlay() {
  playBtn.textContent = '❚❚'
  if (reading) stopRead()
  mode = 'song'
  modeLabel.textContent = dubbing || isDubRecording() ? '配音跟唱中' : '跟曲字幕 · LRC'
  startSyncLoop()
}

function onMediaPause(el) {
  // 配音时原曲保持暂停，不要误触发 UI
  if (el === audio && dubbing) return
  if (el === backing && !dubbing) return
  playBtn.textContent = '▶'
  cancelAnimationFrame(rafId)
  if (clock().currentTime < SUNG[0].time + calib) showIdleCaption()
}

function onMediaEnded(el) {
  if (el === audio && dubbing) return
  if (el === backing && !dubbing) return
  if (dubbing || isDubRecording()) {
    stopDub()
    dubStatus.textContent = (dubStatus.textContent || '') + ' 伴奏已结束。'
    return
  }
  mode = 'idle'
  cancelAnimationFrame(rafId)
  showIdleCaption()
  refreshTime()
}

audio.addEventListener('play', onMediaPlay)
backing?.addEventListener('play', onMediaPlay)
audio.addEventListener('pause', () => onMediaPause(audio))
backing?.addEventListener('pause', () => onMediaPause(backing))
audio.addEventListener('seeked', () => {
  if (dubbing) return
  refreshTime()
  if (mode === 'song') syncSung()
  else if (audio.paused && audio.currentTime < SUNG[0].time + calib) showIdleCaption()
})
backing?.addEventListener('seeked', () => {
  if (!dubbing) return
  refreshTime()
  if (mode === 'song') syncSung()
})
audio.addEventListener('timeupdate', () => {
  if (!dubbing) refreshTime()
})
backing?.addEventListener('timeupdate', () => {
  if (dubbing) refreshTime()
})
audio.addEventListener('loadedmetadata', refreshTime)
backing?.addEventListener('loadedmetadata', refreshTime)
audio.addEventListener('ended', () => onMediaEnded(audio))
backing?.addEventListener('ended', () => onMediaEnded(backing))

speedSelect.addEventListener('change', () => {
  const rate = Number(speedSelect.value)
  audio.playbackRate = rate
  if (backing) backing.playbackRate = rate
  modeLabel.textContent = dubbing ? `配音跟唱中 · ${rate}x` : `跟曲字幕 · ${rate}x`
  if (mode === 'song') syncSung()
})

document.getElementById('calEarlier').addEventListener('click', () => setCalib(calib - 0.25))
document.getElementById('calLater').addEventListener('click', () => setCalib(calib + 0.25))
document.getElementById('clearPinsBtn')?.addEventListener('click', () => {
  setCalib(0)
  modeLabel.textContent = '已重置校准'
})
document.getElementById('readAllBtn').addEventListener('click', () => {
  if (reading) stopRead()
  else startReadAll(0)
})
document.getElementById('dubBtn').addEventListener('click', toggleDub)
document.getElementById('downloadDubBtn').addEventListener('click', downloadDub)
document.getElementById('makeShareBtn').addEventListener('click', makeShareCard)
document.getElementById('downloadCardBtn').addEventListener('click', downloadCard)
document.getElementById('copyShareBtn').addEventListener('click', copyShareText)

try {
  const saved = parseFloat(localStorage.getItem('song01_calib_lrc'))
  if (isFinite(saved)) calib = saved
} catch {}
shareUrlInput.value = location.href.split('#')[0]
setCalib(calib)
renderLyrics()
fitLyricsBoxHeight()
window.addEventListener('resize', fitLyricsBoxHeight)
showIdleCaption()
refreshTime()
if ('speechSynthesis' in window) speechSynthesis.getVoices()
