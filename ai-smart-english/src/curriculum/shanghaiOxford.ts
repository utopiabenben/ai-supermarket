/**
 * 沪教牛津（上海版）主题对齐 + 课标能力对齐
 *
 * 说明：
 * - 不复制课本正文/插图（有版权）；只对齐公开 Module/Unit 主题与可观察能力目标。
 * - 学习资料挂开源绘本/词库/口语句，用于练到「能做课本同主题任务」。
 * - 「掌握」= 本主题 can-do 经练习验证；纸质正版课本仍建议家校并用。
 */
import type { CompetencyId, LevelId } from '@/types/learning'

export type ShanghaiGradeCode = 'K' | 'G1' | 'G2' | 'G3' | 'G4' | 'G5' | 'G6'

export interface CurriculumUnit {
  id: string
  grade: ShanghaiGradeCode
  gradeLabel: string
  /** A=上学期 B=下学期 P=幼小预备 */
  term: 'A' | 'B' | 'P'
  moduleEn: string
  moduleZh: string
  unitEn: string
  unitZh: string
  levelId: LevelId
  /** 课标向能力 */
  competencies: CompetencyId[]
  /** 学完本主题应能做到 */
  canDo: string[]
  /** 建议核心词（自编对齐，非原书词表照搬） */
  focusWords: string[]
  /** 挂接 Storybooks Canada id */
  storybookIds: string[]
  /** 口语跟读句（可与 SPEAK_BANK 互补） */
  speakLines: string[]
}

export interface LevelCurriculumTrack {
  levelId: LevelId
  grade: ShanghaiGradeCode
  gradeLabel: string
  textbook: string
  focus: string
  units: CurriculumUnit[]
}

function u(
  partial: Omit<CurriculumUnit, 'id'> & { id?: string },
): CurriculumUnit {
  const id =
    partial.id ||
    `${partial.grade}_${partial.term}_${partial.unitEn.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`.slice(0, 48)
  return { ...partial, id }
}

/** 全量主题库（沪教牛津公开目录主题对齐） */
export const CURRICULUM_UNITS: CurriculumUnit[] = [
  // —— 幼小 / L1–L3：对接一年级主题预备 ——
  u({
    grade: 'K',
    gradeLabel: '幼儿园·幼小衔接',
    term: 'P',
    moduleEn: 'Getting to know you',
    moduleZh: '认识你我',
    unitEn: 'Greetings',
    unitZh: '问候',
    levelId: 'L1',
    competencies: ['listening', 'speaking'],
    canDo: ['听到 Hello/Hi 能回应', '愿意跟读简单问候', '指认自己的名字场景'],
    focusWords: ['hello', 'hi', 'bye', 'name'],
    storybookIds: ['0008'],
    speakLines: ['Hello!', 'Hi!', 'Bye-bye!'],
  }),
  u({
    grade: 'K',
    gradeLabel: '幼儿园·幼小衔接',
    term: 'P',
    moduleEn: 'The natural world',
    moduleZh: '自然世界',
    unitEn: 'Animals',
    unitZh: '动物朋友',
    levelId: 'L1',
    competencies: ['listening', 'vocab'],
    canDo: ['听音指认常见动物', '模仿动物名称发音'],
    focusWords: ['cat', 'dog', 'bird', 'fish'],
    storybookIds: ['0004'],
    speakLines: ['I see a cat.', 'It is a dog.'],
  }),
  u({
    grade: 'K',
    gradeLabel: '幼儿园·幼小衔接',
    term: 'P',
    moduleEn: 'Places and activities',
    moduleZh: '场所与活动',
    unitEn: 'Actions',
    unitZh: '动作指令',
    levelId: 'L2',
    competencies: ['listening', 'speaking'],
    canDo: ['听懂简单动作指令', '边说边做 run/jump'],
    focusWords: ['run', 'jump', 'walk', 'sit'],
    storybookIds: ['0008'],
    speakLines: ['I can run.', 'I can jump.'],
  }),
  u({
    grade: 'K',
    gradeLabel: '幼儿园·幼小衔接',
    term: 'P',
    moduleEn: 'Things around us',
    moduleZh: '身边事物',
    unitEn: 'Weather',
    unitZh: '天气',
    levelId: 'L2',
    competencies: ['listening', 'vocab'],
    canDo: ['听懂 sunny/rainy', '看图说出简单天气'],
    focusWords: ['sunny', 'rainy', 'hot', 'cold'],
    storybookIds: ['0001'],
    speakLines: ['It is sunny.', 'It is rainy.'],
  }),
  u({
    grade: 'K',
    gradeLabel: '幼儿园·幼小衔接',
    term: 'P',
    moduleEn: 'My favourite things',
    moduleZh: '我喜欢的',
    unitEn: 'Food I like',
    unitZh: '食物',
    levelId: 'L3',
    competencies: ['speaking', 'vocab'],
    canDo: ['说出喜欢的食物', '跟读 I like …'],
    focusWords: ['apple', 'banana', 'milk', 'bread'],
    storybookIds: ['0141'],
    speakLines: ['I like apples.', 'Yummy!'],
  }),

  // —— 一年级 / L4–L5 ——
  u({
    grade: 'G1',
    gradeLabel: '小学一年级',
    term: 'A',
    moduleEn: 'Getting to know you',
    moduleZh: '认识你我',
    unitEn: 'Greetings',
    unitZh: '问候',
    levelId: 'L4',
    competencies: ['listening', 'speaking'],
    canDo: ['熟练问候与道别', '询问/回答简单名字'],
    focusWords: ['hello', 'goodbye', 'please', 'thank'],
    storybookIds: ['0008', '0087'],
    speakLines: ['Hello! My name is …', 'Nice to meet you.'],
  }),
  u({
    grade: 'G1',
    gradeLabel: '小学一年级',
    term: 'A',
    moduleEn: 'Me, my family and friends',
    moduleZh: '我、家人和朋友',
    unitEn: 'My family',
    unitZh: '我的家人',
    levelId: 'L4',
    competencies: ['speaking', 'vocab', 'reading'],
    canDo: ['指认家庭成员词', '简单介绍家人'],
    focusWords: ['mum', 'dad', 'brother', 'sister'],
    storybookIds: ['0004'],
    speakLines: ['This is my mum.', 'I love my family.'],
  }),
  u({
    grade: 'G1',
    gradeLabel: '小学一年级',
    term: 'A',
    moduleEn: 'Places and activities',
    moduleZh: '场所与活动',
    unitEn: 'In the classroom',
    unitZh: '在教室',
    levelId: 'L5',
    competencies: ['listening', 'vocab'],
    canDo: ['听懂教室物品词', '按指令指物'],
    focusWords: ['book', 'pen', 'bag', 'desk'],
    storybookIds: ['0087'],
    speakLines: ['This is my book.', 'Open your book.'],
  }),
  u({
    grade: 'G1',
    gradeLabel: '小学一年级',
    term: 'A',
    moduleEn: 'The natural world',
    moduleZh: '自然世界',
    unitEn: 'On the farm / In the zoo',
    unitZh: '农场与动物园',
    levelId: 'L5',
    competencies: ['listening', 'reading', 'vocab'],
    canDo: ['听音找动物', '看图说动物名'],
    focusWords: ['pig', 'duck', 'cow', 'zoo'],
    storybookIds: ['0004', '0111'],
    speakLines: ['I see a duck.', 'At the zoo.'],
  }),
  u({
    grade: 'G1',
    gradeLabel: '小学一年级',
    term: 'B',
    moduleEn: 'Using my five senses',
    moduleZh: '五感',
    unitEn: 'Look and see',
    unitZh: '看与听',
    levelId: 'L5',
    competencies: ['listening', 'speaking'],
    canDo: ['用 see/hear 描述', '完成听辨练习'],
    focusWords: ['see', 'hear', 'look', 'listen'],
    storybookIds: ['0001', '0008'],
    speakLines: ['I can see …', 'I can hear …'],
  }),
  u({
    grade: 'G1',
    gradeLabel: '小学一年级',
    term: 'B',
    moduleEn: 'Things around us',
    moduleZh: '身边事物',
    unitEn: 'Seasons / Weather / Clothes',
    unitZh: '季节天气衣服',
    levelId: 'L5',
    competencies: ['vocab', 'speaking'],
    canDo: ['说出季节/天气', '匹配衣服与天气'],
    focusWords: ['spring', 'summer', 'coat', 'hat'],
    storybookIds: ['0001'],
    speakLines: ['It is cold.', 'Put on your coat.'],
  }),

  // —— 二年级 / L5–L6 ——
  u({
    grade: 'G2',
    gradeLabel: '小学二年级',
    term: 'A',
    moduleEn: 'Me, my family and friends',
    moduleZh: '我、家人和朋友',
    unitEn: 'I can …',
    unitZh: '我能…',
    levelId: 'L5',
    competencies: ['speaking', 'listening'],
    canDo: ['用 I can 说能力', '听懂他人能力描述'],
    focusWords: ['swim', 'sing', 'draw', 'read'],
    storybookIds: ['0008', '0087'],
    speakLines: ['I can swim.', 'I can read.'],
  }),
  u({
    grade: 'G2',
    gradeLabel: '小学二年级',
    term: 'A',
    moduleEn: 'Places and activities',
    moduleZh: '场所与活动',
    unitEn: 'In my room / kitchen',
    unitZh: '房间与厨房',
    levelId: 'L6',
    competencies: ['vocab', 'listening'],
    canDo: ['辨认房间物品', '听指令找物'],
    focusWords: ['bed', 'chair', 'kitchen', 'table'],
    storybookIds: ['0001'],
    speakLines: ['This is my room.', 'In the kitchen.'],
  }),
  u({
    grade: 'G2',
    gradeLabel: '小学二年级',
    term: 'B',
    moduleEn: 'My favourite things',
    moduleZh: '我喜欢的',
    unitEn: 'Animals / Food I like',
    unitZh: '喜欢的动物与食物',
    levelId: 'L6',
    competencies: ['speaking', 'vocab'],
    canDo: ['表达喜好', '简单说明理由'],
    focusWords: ['like', 'favourite', 'animal', 'food'],
    storybookIds: ['0141', '0158'],
    speakLines: ['My favourite animal is …', 'I like eating …'],
  }),

  // —— 三年级 / L6 ——
  u({
    grade: 'G3',
    gradeLabel: '小学三年级',
    term: 'A',
    moduleEn: 'Getting to know you',
    moduleZh: '认识你我',
    unitEn: 'How are you? / name / age',
    unitZh: '问好、姓名与年龄',
    levelId: 'L6',
    competencies: ['speaking', 'listening'],
    canDo: ['问答 how are you / name / age', '完成短对话'],
    focusWords: ['how', 'old', 'fine', 'thanks'],
    storybookIds: ['0008'],
    speakLines: ['How are you?', 'I am fine, thank you.', 'I am seven.'],
  }),
  u({
    grade: 'G3',
    gradeLabel: '小学三年级',
    term: 'A',
    moduleEn: 'Places and activities',
    moduleZh: '场所与活动',
    unitEn: 'My school / Shopping / Park',
    unitZh: '学校、购物、公园',
    levelId: 'L6',
    competencies: ['reading', 'vocab', 'listening'],
    canDo: ['认读场所词', '听懂简单购物/公园指令'],
    focusWords: ['school', 'shop', 'park', 'teacher'],
    storybookIds: ['0087', '0262'],
    speakLines: ['This is my school.', 'Let’s go to the park.'],
  }),
  u({
    grade: 'G3',
    gradeLabel: '小学三年级',
    term: 'B',
    moduleEn: 'Things around us',
    moduleZh: '身边事物',
    unitEn: 'Shapes / Colours / Seasons',
    unitZh: '形状颜色季节',
    levelId: 'L6',
    competencies: ['vocab', 'speaking'],
    canDo: ['说出颜色形状', '描述季节特点'],
    focusWords: ['red', 'blue', 'circle', 'square'],
    storybookIds: ['0001'],
    speakLines: ['It is red.', 'I like spring.'],
  }),

  // —— 四年级 / L7 ——
  u({
    grade: 'G4',
    gradeLabel: '小学四年级',
    term: 'A',
    moduleEn: 'Me, my family and friends',
    moduleZh: '我、家人和朋友',
    unitEn: 'Jobs / Friends',
    unitZh: '职业与朋友',
    levelId: 'L7',
    competencies: ['speaking', 'vocab', 'writing'],
    canDo: ['介绍职业', '描述朋友特点', '写一句介绍'],
    focusWords: ['doctor', 'teacher', 'friend', 'help'],
    storybookIds: ['0066', '0315'],
    speakLines: ['My mum is a teacher.', 'I have a friend.'],
  }),
  u({
    grade: 'G4',
    gradeLabel: '小学四年级',
    term: 'A',
    moduleEn: 'Places and activities',
    moduleZh: '场所与活动',
    unitEn: 'School / Home / Shop',
    unitZh: '学校社区与商店',
    levelId: 'L7',
    competencies: ['listening', 'reading'],
    canDo: ['听懂社区场景对话', '读短文找信息'],
    focusWords: ['home', 'street', 'shop', 'near'],
    storybookIds: ['0262', '0294'],
    speakLines: ['I live near the shop.', 'Around my home.'],
  }),
  u({
    grade: 'G4',
    gradeLabel: '小学四年级',
    term: 'B',
    moduleEn: 'My favourite things',
    moduleZh: '我喜欢的',
    unitEn: 'Sports / Cute animals',
    unitZh: '运动与可爱动物',
    levelId: 'L7',
    competencies: ['speaking', 'reading'],
    canDo: ['谈论运动喜好', '读懂动物短文'],
    focusWords: ['sport', 'football', 'swim', 'cute'],
    storybookIds: ['0111', '0158'],
    speakLines: ['I play football.', 'What a cute animal!'],
  }),

  // —— 五年级 / L7–L8 ——
  u({
    grade: 'G5',
    gradeLabel: '小学五年级',
    term: 'A',
    moduleEn: 'Getting to know each other',
    moduleZh: '彼此了解',
    unitEn: 'Birthday / School / Future',
    unitZh: '生日、上学与未来',
    levelId: 'L8',
    competencies: ['speaking', 'writing', 'reading'],
    canDo: ['谈论生日与上学路', '简单说未来愿望', '写短句日记'],
    focusWords: ['birthday', 'future', 'dream', 'school'],
    storybookIds: ['0110', '0324'],
    speakLines: ['My birthday is in May.', 'I want to be a scientist.'],
  }),
  u({
    grade: 'G5',
    gradeLabel: '小学五年级',
    term: 'B',
    moduleEn: 'Things around us',
    moduleZh: '身边事物',
    unitEn: 'Weather / Changes / Signs',
    unitZh: '天气、变化与标志',
    levelId: 'L8',
    competencies: ['reading', 'listening', 'vocab'],
    canDo: ['读懂标志与天气描述', '听短文抓住变化信息'],
    focusWords: ['weather', 'change', 'sign', 'noisy'],
    storybookIds: ['0072', '0110'],
    speakLines: ['The weather is changing.', 'Look at the sign.'],
  }),
  u({
    grade: 'G5',
    gradeLabel: '小学五年级',
    term: 'B',
    moduleEn: 'More things to learn',
    moduleZh: '拓展学习',
    unitEn: 'Museums / Holidays / Story time',
    unitZh: '博物馆、节日与故事',
    levelId: 'L8',
    competencies: ['reading', 'speaking', 'writing'],
    canDo: ['读故事并复述要点', '介绍节日/参观经历'],
    focusWords: ['museum', 'holiday', 'story', 'visit'],
    storybookIds: ['0066', '0315', '0324'],
    speakLines: ['We visited a museum.', 'I like this story.'],
  }),

  // —— 六年级 / L8 ——
  u({
    grade: 'G6',
    gradeLabel: '小学六年级',
    term: 'A',
    moduleEn: 'Family and friends',
    moduleZh: '家庭与朋友',
    unitEn: 'Family and relatives',
    unitZh: '家人与亲戚',
    levelId: 'L8',
    competencies: ['speaking', 'writing', 'reading'],
    canDo: ['较完整介绍家庭', '写一段连贯介绍'],
    focusWords: ['relative', 'cousin', 'together', 'care'],
    storybookIds: ['0294', '0262'],
    speakLines: ['We care for each other.', 'My family is big.'],
  }),
  u({
    grade: 'G6',
    gradeLabel: '小学六年级',
    term: 'A',
    moduleEn: 'School life',
    moduleZh: '学校生活',
    unitEn: 'Rules / Going to school',
    unitZh: '规则与上学',
    levelId: 'L8',
    competencies: ['reading', 'listening', 'writing'],
    canDo: ['理解校规短文', '表达遵守规则'],
    focusWords: ['rule', 'must', 'should', 'safe'],
    storybookIds: ['0087', '0324'],
    speakLines: ['We must follow the rules.', 'Going to school is fun.'],
  }),
]

/** 每个产品等级对应的课本年级轨道 */
export const LEVEL_CURRICULUM: Record<LevelId, LevelCurriculumTrack> = {
  L1: {
    levelId: 'L1',
    grade: 'K',
    gradeLabel: '幼儿园中班前后',
    textbook: '沪教牛津主题预备 · 问候/动物',
    focus: '愿听、愿模仿；对接一年级 Module1/4 预备',
    units: CURRICULUM_UNITS.filter((x) => x.levelId === 'L1'),
  },
  L2: {
    levelId: 'L2',
    grade: 'K',
    gradeLabel: '幼儿园中大班',
    textbook: '沪教牛津主题预备 · 动作/天气',
    focus: '听懂指令与常见词；对接一二年级活动/天气主题',
    units: CURRICULUM_UNITS.filter((x) => x.levelId === 'L2'),
  },
  L3: {
    levelId: 'L3',
    grade: 'K',
    gradeLabel: '大班～幼小衔接',
    textbook: '沪教牛津主题预备 · 食物喜好',
    focus: '跟读短句、表达喜好；对接一年级下 Module2',
    units: CURRICULUM_UNITS.filter((x) => x.levelId === 'L3'),
  },
  L4: {
    levelId: 'L4',
    grade: 'G1',
    gradeLabel: '小学一年级',
    textbook: '牛津英语（上海版）一年级 · Module1–2',
    focus: '问候、家人朋友；听说为主',
    units: CURRICULUM_UNITS.filter((x) => x.levelId === 'L4'),
  },
  L5: {
    levelId: 'L5',
    grade: 'G1',
    gradeLabel: '小学一～二年级',
    textbook: '牛津英语（上海版）一～二年级 · 教室/动物/五感/能力',
    focus: '场所词汇、I can、五感表达',
    units: CURRICULUM_UNITS.filter((x) => x.levelId === 'L5'),
  },
  L6: {
    levelId: 'L6',
    grade: 'G3',
    gradeLabel: '小学二～三年级',
    textbook: '牛津英语（上海版）二～三年级 · 学校/颜色/喜好',
    focus: '短对话、场所阅读、颜色季节',
    units: CURRICULUM_UNITS.filter((x) => x.levelId === 'L6'),
  },
  L7: {
    levelId: 'L7',
    grade: 'G4',
    gradeLabel: '小学四～五年级',
    textbook: '牛津英语（上海版）四年级 · 职业/社区/运动',
    focus: '介绍人物、社区场景、读写起步',
    units: CURRICULUM_UNITS.filter((x) => x.levelId === 'L7'),
  },
  L8: {
    levelId: 'L8',
    grade: 'G5',
    gradeLabel: '小学五～六年级',
    textbook: '牛津英语（上海版）五～六年级 · 未来/故事/规则',
    focus: '篇章理解、主题表达、短文',
    units: CURRICULUM_UNITS.filter((x) => x.levelId === 'L8'),
  },
}

export function trackForLevel(levelId: LevelId) {
  return LEVEL_CURRICULUM[levelId]
}

export function unitsForLevel(levelId: LevelId) {
  return LEVEL_CURRICULUM[levelId]?.units ?? []
}

export function unitsForGrade(grade: ShanghaiGradeCode) {
  return CURRICULUM_UNITS.filter((u) => u.grade === grade)
}

/** 本级「掌握课本对齐能力」清单 */
export function masteryChecklist(levelId: LevelId) {
  return unitsForLevel(levelId).flatMap((unit) =>
    unit.canDo.map((item) => ({
      unitId: unit.id,
      unitLabel: `${unit.moduleZh} · ${unit.unitZh}`,
      canDo: item,
      competencies: unit.competencies,
      storybookIds: unit.storybookIds,
    })),
  )
}

export function storybookIdsForLevel(levelId: LevelId) {
  return [...new Set(unitsForLevel(levelId).flatMap((u) => u.storybookIds))]
}
