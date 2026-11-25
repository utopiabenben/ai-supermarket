import { trackForLevel, unitsForLevel } from '@/curriculum/shanghaiOxford'
import { assessmentForLevel as assessmentFromBank } from '@/assessment/bank'
import type {
  LearningActivity,
  LevelId,
  ListenLesson,
  WordPair,
} from '@/types/learning'
import { defaultBookForLevel } from './books'

const LEVEL_ORDER: LevelId[] = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8']

function act(
  levelId: LevelId,
  day: number,
  title: string,
  category: LearningActivity['category'],
  competencyId: LearningActivity['competencyId'],
  contentId: string,
  routeName: string,
  durationMin = 10,
): LearningActivity {
  return {
    activityId: `${levelId.toLowerCase()}_d${day}_${category}`,
    dayIndex: day,
    title,
    category,
    durationMin,
    levelId,
    competencyId,
    contentId,
    status: 'not_started',
    routeName,
  }
}

/**
 * 按「沪教牛津主题 + 课标能力」生成 7 天任务。
 * 不嵌入受版权保护的课本正文；任务对齐公开 Module/Unit 主题与 can-do。
 */
export function buildWeekPlan(levelId: LevelId): LearningActivity[] {
  const track = trackForLevel(levelId)
  const units = unitsForLevel(levelId)
  const book = defaultBookForLevel(levelId)
  const storyId = units.flatMap((u) => u.storybookIds)[0]
  const speakId = `speak_${levelId.toLowerCase()}`
  const vocabId = `vocab_${levelId.toLowerCase()}`

  if (units.length) {
    const u0 = units[0]
    const u1 = units[1] || units[0]
    const u2 = units[2] || units[0]
    return [
      act(
        levelId,
        1,
        `听 · ${u0.unitZh}（${track.gradeLabel}）`,
        'listen',
        'listening',
        `listen_${u0.id}`,
        'listen',
      ),
      act(
        levelId,
        2,
        `听辨 · ${u1.moduleZh}`,
        'listen',
        u1.competencies.includes('phonics') ? 'phonics' : 'listening',
        `listen_${u1.id}`,
        'listen',
      ),
      act(
        levelId,
        3,
        `词汇 · ${u1.focusWords.slice(0, 3).join(' / ')}`,
        'game',
        'vocab',
        vocabId,
        'word-game',
      ),
      act(
        levelId,
        4,
        `绘本 · ${u2.unitZh}${storyId ? '' : ` · ${book.title}`}`,
        'read',
        'reading',
        storyId ? `storybooks_${storyId}` : book.contentId,
        'reader',
      ),
      act(
        levelId,
        5,
        `说 · ${u0.speakLines[0] || '跟读短句'}`,
        'speak',
        'speaking',
        speakId,
        'speaking',
      ),
      act(
        levelId,
        6,
        units.some((x) => x.competencies.includes('writing'))
          ? `写 · ${u2.canDo[0] || '写一句'}`
          : `词汇巩固 · ${u2.unitZh}`,
        units.some((x) => x.competencies.includes('writing')) ? 'write' : 'game',
        units.some((x) => x.competencies.includes('writing')) ? 'writing' : 'vocab',
        vocabId,
        'word-game',
      ),
      act(
        levelId,
        7,
        `复习 · ${track.textbook.split('·')[0].trim()} 主题过关`,
        'review',
        'reading',
        storyId ? `storybooks_${storyId}` : book.contentId,
        'reader',
      ),
    ]
  }

  // 兜底：无课程映射时仍返回旧模板
  return buildLegacyWeekPlan(levelId)
}

/** 旧版固定模板（兜底） */
function buildLegacyWeekPlan(levelId: LevelId): LearningActivity[] {
  const book = defaultBookForLevel(levelId)
  const plans: Record<LevelId, LearningActivity[]> = {
    L1: [
      act('L1', 1, '问候儿歌 Hello', 'listen', 'listening', 'listen_l1_hello', 'listen'),
      act('L1', 2, '动物听音找图', 'listen', 'listening', 'listen_l1_animals', 'listen'),
      act('L1', 3, '动作指令 Listen & Do', 'listen', 'listening', 'listen_l1_action', 'listen'),
      act('L1', 4, `绘本 · ${book.title}`, 'read', 'reading', book.contentId, 'reader'),
      act('L1', 5, '跟读 Hello', 'speak', 'speaking', 'speak_l1', 'speaking'),
      act('L1', 6, '词汇小游戏 · 动物', 'game', 'vocab', 'vocab_l1', 'word-game'),
      act('L1', 7, '复习 + 家长观察', 'review', 'vocab', 'vocab_l1', 'word-game'),
    ],
    L2: [
      act('L2', 1, '公园指令歌', 'listen', 'listening', 'listen_l2_park', 'listen'),
      act('L2', 2, '听音选动作', 'listen', 'listening', 'listen_l2_action', 'listen'),
      act('L2', 3, '天气小听力', 'listen', 'listening', 'listen_l2_weather', 'listen'),
      act('L2', 4, `绘本 · ${book.title}`, 'read', 'reading', book.contentId, 'reader'),
      act('L2', 5, '说一说 I can run', 'speak', 'speaking', 'speak_l2', 'speaking'),
      act('L2', 6, '词汇 · 动作与天气', 'game', 'vocab', 'vocab_l2', 'word-game'),
      act('L2', 7, '周末小复盘', 'review', 'listening', 'listen_l2_park', 'listen'),
    ],
    L3: [
      act('L3', 1, '厨房词汇听力', 'listen', 'listening', 'listen_l3_food', 'listen'),
      act('L3', 2, '听短句找图', 'listen', 'listening', 'listen_l3_sentence', 'listen'),
      act('L3', 3, '颜色与水果', 'game', 'vocab', 'vocab_l3', 'word-game'),
      act('L3', 4, `绘本 · ${book.title}`, 'read', 'reading', book.contentId, 'reader'),
      act('L3', 5, '介绍食物 I like…', 'speak', 'speaking', 'speak_l3', 'speaking'),
      act('L3', 6, '配对巩固', 'game', 'vocab', 'vocab_l3', 'word-game'),
      act('L3', 7, '小厨师复习', 'review', 'reading', book.contentId, 'reader'),
    ],
    L4: [
      act('L4', 1, '太空主题听力', 'listen', 'listening', 'listen_l4_space', 'listen'),
      act('L4', 2, '拼读入门 a-e-i', 'listen', 'phonics', 'listen_l4_phonics', 'listen'),
      act('L4', 3, '词汇 · 太空', 'game', 'vocab', 'vocab_l4', 'word-game'),
      act('L4', 4, `绘本 · ${book.title}`, 'read', 'reading', book.contentId, 'reader'),
      act('L4', 5, '描述 I see the moon', 'speak', 'speaking', 'speak_l4', 'speaking'),
      act('L4', 6, '短句跟读', 'speak', 'speaking', 'speak_l4', 'speaking'),
      act('L4', 7, '太空周复盘', 'review', 'vocab', 'vocab_l4', 'word-game'),
    ],
    L5: [
      act('L5', 1, '学校场景听力', 'listen', 'listening', 'listen_l5_school', 'listen'),
      act('L5', 2, '拼读巩固', 'listen', 'phonics', 'listen_l5_phonics', 'listen'),
      act('L5', 3, '词汇 · 学校', 'game', 'vocab', 'vocab_l5', 'word-game'),
      act('L5', 4, `绘本 · ${book.title}`, 'read', 'reading', book.contentId, 'reader'),
      act('L5', 5, '介绍我的一天', 'speak', 'speaking', 'speak_l5', 'speaking'),
      act('L5', 6, '写名字与短词', 'write', 'writing', 'write_l5', 'word-game'),
      act('L5', 7, '学校周复盘', 'review', 'reading', book.contentId, 'reader'),
    ],
    L6: [
      act('L6', 1, '天气故事听力', 'listen', 'listening', 'listen_l6_weather', 'listen'),
      act('L6', 2, '段落理解准备', 'listen', 'listening', 'listen_l6_story', 'listen'),
      act('L6', 3, '词汇 · 天气与装备', 'game', 'vocab', 'vocab_l6', 'word-game'),
      act('L6', 4, `绘本 · ${book.title}`, 'read', 'reading', book.contentId, 'reader'),
      act('L6', 5, '讲述雨天经历', 'speak', 'speaking', 'speak_l6', 'speaking'),
      act('L6', 6, '写两句天气日记', 'write', 'writing', 'write_l6', 'word-game'),
      act('L6', 7, '综合复习', 'review', 'listening', 'listen_l6_weather', 'listen'),
    ],
    L7: [
      act('L7', 1, '社区职业听力', 'listen', 'listening', 'listen_l7_jobs', 'listen'),
      act('L7', 2, '信息听取练习', 'listen', 'listening', 'listen_l7_info', 'listen'),
      act('L7', 3, '词汇 · 职业', 'game', 'vocab', 'vocab_l7', 'word-game'),
      act('L7', 4, `绘本 · ${book.title}`, 'read', 'reading', book.contentId, 'reader'),
      act('L7', 5, '介绍一个帮手', 'speak', 'speaking', 'speak_l7', 'speaking'),
      act('L7', 6, '写短介绍卡', 'write', 'writing', 'write_l7', 'word-game'),
      act('L7', 7, '社区主题复盘', 'review', 'reading', book.contentId, 'reader'),
    ],
    L8: [
      act('L8', 1, '梦想主题听力', 'listen', 'listening', 'listen_l8_dream', 'listen'),
      act('L8', 2, '篇章理解', 'listen', 'listening', 'listen_l8_passage', 'listen'),
      act('L8', 3, '词汇 · 未来与学习', 'game', 'vocab', 'vocab_l8', 'word-game'),
      act('L8', 4, `绘本 · ${book.title}`, 'read', 'reading', book.contentId, 'reader'),
      act('L8', 5, '演讲：Future Me', 'speak', 'speaking', 'speak_l8', 'speaking'),
      act('L8', 6, '写一段梦想短文', 'write', 'writing', 'write_l8', 'word-game'),
      act('L8', 7, '阶段总复习', 'review', 'reading', book.contentId, 'reader'),
    ],
  }
  return (plans[levelId] || plans.L1).map((a) => ({ ...a }))
}

export const LISTEN_LESSONS: Record<string, ListenLesson> = {
  listen_l1_hello: {
    contentId: 'listen_l1_hello',
    title: '问候儿歌 Hello',
    levelId: 'L1',
    lines: [
      { text: 'Hello!', hint: '你好' },
      { text: 'Hello, friends!', hint: '你好，朋友们' },
      { text: 'Nice to meet you.', hint: '很高兴见到你' },
    ],
    check: {
      questionId: 'l1_hello_q',
      prompt: '听到 Hello 时，你可以说？',
      options: [
        { id: 'a', label: 'Hello!', imageEmoji: '🙂' },
        { id: 'b', label: 'Sleep!', imageEmoji: '😴' },
        { id: 'c', label: 'Run!', imageEmoji: '🏃' },
      ],
      correctId: 'a',
    },
  },
  listen_l1_animals: {
    contentId: 'listen_l1_animals',
    title: '动物听音找图',
    levelId: 'L1',
    lines: [
      { text: 'cat', hint: '猫' },
      { text: 'dog', hint: '狗' },
      { text: 'bird', hint: '鸟' },
    ],
    check: {
      questionId: 'l1_animal_q',
      prompt: '听到 cat 选哪一个？',
      options: [
        { id: 'a', label: '狗', imageEmoji: '🐶' },
        { id: 'b', label: '猫', imageEmoji: '🐱' },
        { id: 'c', label: '鱼', imageEmoji: '🐟' },
      ],
      correctId: 'b',
    },
  },
  listen_l1_action: {
    contentId: 'listen_l1_action',
    title: '动作指令',
    levelId: 'L1',
    lines: [
      { text: 'Clap your hands', hint: '拍手' },
      { text: 'Stamp your feet', hint: '跺脚' },
      { text: 'Sit down', hint: '坐下' },
    ],
    check: {
      questionId: 'l1_action_q',
      prompt: '听到 Clap your hands 该做什么？',
      options: [
        { id: 'a', label: '拍手', imageEmoji: '👏' },
        { id: 'b', label: '坐下', imageEmoji: '🪑' },
        { id: 'c', label: '睡觉', imageEmoji: '🛏️' },
      ],
      correctId: 'a',
    },
  },
  listen_l2_park: {
    contentId: 'listen_l2_park',
    title: '公园指令歌',
    levelId: 'L2',
    lines: [
      { text: 'Run in the park', hint: '在公园跑' },
      { text: 'Jump up high', hint: '往高处跳' },
      { text: 'Fly a kite', hint: '放风筝' },
    ],
    check: {
      questionId: 'l2_park_q',
      prompt: 'Fly a kite 是？',
      options: [
        { id: 'a', label: '放风筝', imageEmoji: '🪁' },
        { id: 'b', label: '睡觉', imageEmoji: '😴' },
        { id: 'c', label: '游泳', imageEmoji: '🏊' },
      ],
      correctId: 'a',
    },
  },
  listen_l2_action: {
    contentId: 'listen_l2_action',
    title: '听音选动作',
    levelId: 'L2',
    lines: [
      { text: 'I can run', hint: '我会跑' },
      { text: 'I can jump', hint: '我会跳' },
      { text: 'I can clap', hint: '我会拍手' },
    ],
    check: {
      questionId: 'l2_action_q',
      prompt: 'I can jump 选？',
      options: [
        { id: 'a', label: '跳', imageEmoji: '🦘' },
        { id: 'b', label: '吃', imageEmoji: '🍎' },
        { id: 'c', label: '睡', imageEmoji: '😴' },
      ],
      correctId: 'a',
    },
  },
  listen_l2_weather: {
    contentId: 'listen_l2_weather',
    title: '天气小听力',
    levelId: 'L2',
    lines: [
      { text: 'It is sunny', hint: '晴天' },
      { text: 'It is rainy', hint: '下雨' },
      { text: 'It is windy', hint: '有风' },
    ],
    check: {
      questionId: 'l2_weather_q',
      prompt: 'sunny 是？',
      options: [
        { id: 'a', label: '晴天', imageEmoji: '☀️' },
        { id: 'b', label: '下雪', imageEmoji: '❄️' },
        { id: 'c', label: '黑夜', imageEmoji: '🌙' },
      ],
      correctId: 'a',
    },
  },
  listen_l3_food: {
    contentId: 'listen_l3_food',
    title: '厨房词汇',
    levelId: 'L3',
    lines: [
      { text: 'apple', hint: '苹果' },
      { text: 'banana', hint: '香蕉' },
      { text: 'salad', hint: '沙拉' },
    ],
    check: {
      questionId: 'l3_food_q',
      prompt: 'banana 是？',
      options: [
        { id: 'a', label: '香蕉', imageEmoji: '🍌' },
        { id: 'b', label: '汽车', imageEmoji: '🚗' },
        { id: 'c', label: '书', imageEmoji: '📖' },
      ],
      correctId: 'a',
    },
  },
  listen_l3_sentence: {
    contentId: 'listen_l3_sentence',
    title: '听短句找图',
    levelId: 'L3',
    lines: [
      { text: 'I like apples', hint: '我喜欢苹果' },
      { text: 'I wash fruit', hint: '我洗水果' },
      { text: 'Yummy salad', hint: '好吃的沙拉' },
    ],
    check: {
      questionId: 'l3_sent_q',
      prompt: 'I like apples 选？',
      options: [
        { id: 'a', label: '苹果', imageEmoji: '🍎' },
        { id: 'b', label: '鞋子', imageEmoji: '👟' },
        { id: 'c', label: '月亮', imageEmoji: '🌙' },
      ],
      correctId: 'a',
    },
  },
  listen_l4_space: {
    contentId: 'listen_l4_space',
    title: '太空主题听力',
    levelId: 'L4',
    lines: [
      { text: 'rocket', hint: '火箭' },
      { text: 'moon', hint: '月亮' },
      { text: 'star', hint: '星星' },
    ],
    check: {
      questionId: 'l4_space_q',
      prompt: 'moon 是？',
      options: [
        { id: 'a', label: '月亮', imageEmoji: '🌕' },
        { id: 'b', label: '树', imageEmoji: '🌳' },
        { id: 'c', label: '鱼', imageEmoji: '🐟' },
      ],
      correctId: 'a',
    },
  },
  listen_l4_phonics: {
    contentId: 'listen_l4_phonics',
    title: '拼读 a-e-i',
    levelId: 'L4',
    lines: [
      { text: '/æ/ apple', hint: 'a 的短音' },
      { text: '/e/ egg', hint: 'e 的短音' },
      { text: '/ɪ/ igloo', hint: 'i 的短音' },
    ],
    check: {
      questionId: 'l4_ph_q',
      prompt: 'apple 开头音接近？',
      options: [
        { id: 'a', label: '/æ/', imageEmoji: '🅰️' },
        { id: 'b', label: '/uː/', imageEmoji: '🅾️' },
        { id: 'c', label: '/ʃ/', imageEmoji: '🤫' },
      ],
      correctId: 'a',
    },
  },
  listen_l5_school: {
    contentId: 'listen_l5_school',
    title: '学校场景',
    levelId: 'L5',
    lines: [
      { text: 'classroom', hint: '教室' },
      { text: 'teacher', hint: '老师' },
      { text: 'notebook', hint: '笔记本' },
    ],
    check: {
      questionId: 'l5_school_q',
      prompt: 'teacher 是？',
      options: [
        { id: 'a', label: '老师', imageEmoji: '👩‍🏫' },
        { id: 'b', label: '火箭', imageEmoji: '🚀' },
        { id: 'c', label: '雨伞', imageEmoji: '☂️' },
      ],
      correctId: 'a',
    },
  },
  listen_l5_phonics: {
    contentId: 'listen_l5_phonics',
    title: '拼读巩固',
    levelId: 'L5',
    lines: [
      { text: 'ship /ʃ/', hint: 'sh 音' },
      { text: 'chip /tʃ/', hint: 'ch 音' },
      { text: 'thin /θ/', hint: 'th 音' },
    ],
    check: {
      questionId: 'l5_ph_q',
      prompt: 'ship 的开头音？',
      options: [
        { id: 'a', label: '/ʃ/', imageEmoji: '🚢' },
        { id: 'b', label: '/b/', imageEmoji: '🅱️' },
        { id: 'c', label: '/m/', imageEmoji: '𝓜' },
      ],
      correctId: 'a',
    },
  },
  listen_l6_weather: {
    contentId: 'listen_l6_weather',
    title: '天气故事听力',
    levelId: 'L6',
    lines: [
      { text: 'It starts to rain', hint: '开始下雨' },
      { text: 'Put on boots', hint: '穿上靴子' },
      { text: 'A rainbow appears', hint: '彩虹出现' },
    ],
    check: {
      questionId: 'l6_w_q',
      prompt: '雨后常见？',
      options: [
        { id: 'a', label: 'rainbow', imageEmoji: '🌈' },
        { id: 'b', label: 'volcano', imageEmoji: '🌋' },
        { id: 'c', label: 'camel', imageEmoji: '🐫' },
      ],
      correctId: 'a',
    },
  },
  listen_l6_story: {
    contentId: 'listen_l6_story',
    title: '段落理解准备',
    levelId: 'L6',
    lines: [
      { text: 'First we see clouds', hint: '首先看见云' },
      { text: 'Then we splash', hint: '然后踩水' },
      { text: 'Finally a rainbow', hint: '最后是彩虹' },
    ],
    check: {
      questionId: 'l6_s_q',
      prompt: 'Finally 之后是？',
      options: [
        { id: 'a', label: 'rainbow', imageEmoji: '🌈' },
        { id: 'b', label: 'bed', imageEmoji: '🛏️' },
        { id: 'c', label: 'bus', imageEmoji: '🚌' },
      ],
      correctId: 'a',
    },
  },
  listen_l7_jobs: {
    contentId: 'listen_l7_jobs',
    title: '社区职业',
    levelId: 'L7',
    lines: [
      { text: 'doctor', hint: '医生' },
      { text: 'firefighter', hint: '消防员' },
      { text: 'teacher', hint: '老师' },
    ],
    check: {
      questionId: 'l7_job_q',
      prompt: 'firefighter 是？',
      options: [
        { id: 'a', label: '消防员', imageEmoji: '🧑‍🚒' },
        { id: 'b', label: '厨师', imageEmoji: '🧑‍🍳' },
        { id: 'c', label: '宇航员', imageEmoji: '🧑‍🚀' },
      ],
      correctId: 'a',
    },
  },
  listen_l7_info: {
    contentId: 'listen_l7_info',
    title: '信息听取',
    levelId: 'L7',
    lines: [
      { text: 'Helpers keep us safe', hint: '帮手保护我们' },
      { text: 'Doctors care for people', hint: '医生照顾人' },
      { text: 'Teachers help us learn', hint: '老师帮助学习' },
    ],
    check: {
      questionId: 'l7_info_q',
      prompt: 'Teachers help us…',
      options: [
        { id: 'a', label: 'learn', imageEmoji: '📚' },
        { id: 'b', label: 'fly', imageEmoji: '✈️' },
        { id: 'c', label: 'disappear', imageEmoji: '👻' },
      ],
      correctId: 'a',
    },
  },
  listen_l8_dream: {
    contentId: 'listen_l8_dream',
    title: '梦想主题',
    levelId: 'L8',
    lines: [
      { text: 'I wonder who I will be', hint: '我想成为谁' },
      { text: 'Maybe a scientist', hint: '也许是科学家' },
      { text: 'I keep learning', hint: '我持续学习' },
    ],
    check: {
      questionId: 'l8_dream_q',
      prompt: '故事强调？',
      options: [
        { id: 'a', label: 'keep learning', imageEmoji: '📖' },
        { id: 'b', label: 'give up', imageEmoji: '🏳️' },
        { id: 'c', label: 'never try', imageEmoji: '🚫' },
      ],
      correctId: 'a',
    },
  },
  listen_l8_passage: {
    contentId: 'listen_l8_passage',
    title: '篇章理解',
    levelId: 'L8',
    lines: [
      { text: 'My future starts today', hint: '未来从今天开始' },
      { text: 'I can write stories', hint: '我能写故事' },
      { text: 'I can help others', hint: '我能帮助别人' },
    ],
    check: {
      questionId: 'l8_pass_q',
      prompt: 'My future starts…',
      options: [
        { id: 'a', label: 'today', imageEmoji: '🌅' },
        { id: 'b', label: 'never', imageEmoji: '⛔' },
        { id: 'c', label: 'yesterday only', imageEmoji: '⏪' },
      ],
      correctId: 'a',
    },
  },
}

export const WORD_BANK: Record<LevelId, WordPair[]> = {
  L1: [
    { id: 'l1w1', word: 'cat', meaning: '猫', emoji: '🐱', levelId: 'L1' },
    { id: 'l1w2', word: 'dog', meaning: '狗', emoji: '🐶', levelId: 'L1' },
    { id: 'l1w3', word: 'bird', meaning: '鸟', emoji: '🐦', levelId: 'L1' },
    { id: 'l1w4', word: 'fish', meaning: '鱼', emoji: '🐟', levelId: 'L1' },
    { id: 'l1w5', word: 'apple', meaning: '苹果', emoji: '🍎', levelId: 'L1' },
    { id: 'l1w6', word: 'book', meaning: '书', emoji: '📖', levelId: 'L1' },
  ],
  L2: [
    { id: 'l2w1', word: 'run', meaning: '跑', emoji: '🏃', levelId: 'L2' },
    { id: 'l2w2', word: 'jump', meaning: '跳', emoji: '🦘', levelId: 'L2' },
    { id: 'l2w3', word: 'sunny', meaning: '晴天', emoji: '☀️', levelId: 'L2' },
    { id: 'l2w4', word: 'rainy', meaning: '下雨', emoji: '🌧️', levelId: 'L2' },
    { id: 'l2w5', word: 'park', meaning: '公园', emoji: '🏞️', levelId: 'L2' },
    { id: 'l2w6', word: 'kite', meaning: '风筝', emoji: '🪁', levelId: 'L2' },
  ],
  L3: [
    { id: 'l3w1', word: 'apple', meaning: '苹果', emoji: '🍎', levelId: 'L3' },
    { id: 'l3w2', word: 'banana', meaning: '香蕉', emoji: '🍌', levelId: 'L3' },
    { id: 'l3w3', word: 'salad', meaning: '沙拉', emoji: '🥗', levelId: 'L3' },
    { id: 'l3w4', word: 'wash', meaning: '洗', emoji: '🧼', levelId: 'L3' },
    { id: 'l3w5', word: 'yummy', meaning: '好吃', emoji: '😋', levelId: 'L3' },
    { id: 'l3w6', word: 'chef', meaning: '厨师', emoji: '👨‍🍳', levelId: 'L3' },
  ],
  L4: [
    { id: 'l4w1', word: 'rocket', meaning: '火箭', emoji: '🚀', levelId: 'L4' },
    { id: 'l4w2', word: 'moon', meaning: '月亮', emoji: '🌕', levelId: 'L4' },
    { id: 'l4w3', word: 'star', meaning: '星星', emoji: '⭐', levelId: 'L4' },
    { id: 'l4w4', word: 'space', meaning: '太空', emoji: '🌌', levelId: 'L4' },
    { id: 'l4w5', word: 'planet', meaning: '行星', emoji: '🪐', levelId: 'L4' },
    { id: 'l4w6', word: 'bright', meaning: '明亮', emoji: '✨', levelId: 'L4' },
  ],
  L5: [
    { id: 'l5w1', word: 'school', meaning: '学校', emoji: '🏫', levelId: 'L5' },
    { id: 'l5w2', word: 'teacher', meaning: '老师', emoji: '👩‍🏫', levelId: 'L5' },
    { id: 'l5w3', word: 'read', meaning: '阅读', emoji: '📖', levelId: 'L5' },
    { id: 'l5w4', word: 'write', meaning: '书写', emoji: '✏️', levelId: 'L5' },
    { id: 'l5w5', word: 'share', meaning: '分享', emoji: '🤝', levelId: 'L5' },
    { id: 'l5w6', word: 'friend', meaning: '朋友', emoji: '👫', levelId: 'L5' },
  ],
  L6: [
    { id: 'l6w1', word: 'rain', meaning: '雨', emoji: '🌧️', levelId: 'L6' },
    { id: 'l6w2', word: 'boots', meaning: '靴子', emoji: '🥾', levelId: 'L6' },
    { id: 'l6w3', word: 'puddle', meaning: '水坑', emoji: '💦', levelId: 'L6' },
    { id: 'l6w4', word: 'rainbow', meaning: '彩虹', emoji: '🌈', levelId: 'L6' },
    { id: 'l6w5', word: 'umbrella', meaning: '雨伞', emoji: '☂️', levelId: 'L6' },
    { id: 'l6w6', word: 'adventure', meaning: '冒险', emoji: '🧭', levelId: 'L6' },
  ],
  L7: [
    { id: 'l7w1', word: 'doctor', meaning: '医生', emoji: '🧑‍⚕️', levelId: 'L7' },
    { id: 'l7w2', word: 'firefighter', meaning: '消防员', emoji: '🧑‍🚒', levelId: 'L7' },
    { id: 'l7w3', word: 'teacher', meaning: '老师', emoji: '👩‍🏫', levelId: 'L7' },
    { id: 'l7w4', word: 'helper', meaning: '帮手', emoji: '🦸', levelId: 'L7' },
    { id: 'l7w5', word: 'safe', meaning: '安全', emoji: '🛡️', levelId: 'L7' },
    { id: 'l7w6', word: 'city', meaning: '城市', emoji: '🏙️', levelId: 'L7' },
  ],
  L8: [
    { id: 'l8w1', word: 'future', meaning: '未来', emoji: '🔮', levelId: 'L8' },
    { id: 'l8w2', word: 'scientist', meaning: '科学家', emoji: '🧑‍🔬', levelId: 'L8' },
    { id: 'l8w3', word: 'story', meaning: '故事', emoji: '📚', levelId: 'L8' },
    { id: 'l8w4', word: 'learn', meaning: '学习', emoji: '🎓', levelId: 'L8' },
    { id: 'l8w5', word: 'dream', meaning: '梦想', emoji: '💭', levelId: 'L8' },
    { id: 'l8w6', word: 'today', meaning: '今天', emoji: '🌅', levelId: 'L8' },
  ],
}

export const SPEAK_BANK: Record<LevelId, string[]> = {
  L1: ['Hello!', 'Hi, cat!', 'Nice to meet you.'],
  L2: ['I can run.', 'I can jump.', 'It is sunny.'],
  L3: ['I like apples.', 'Yummy salad!', 'I am a little chef.'],
  L4: ['Blast off!', 'I see the moon.', 'The stars are bright.'],
  L5: ['I go to school.', 'I read a book.', 'I write my name.'],
  L6: ['It is raining.', 'I put on boots.', 'I see a rainbow.'],
  L7: ['Doctors help people.', 'Firefighters keep us safe.', 'Thank you, helpers!'],
  L8: ['I wonder who I will be.', 'I will keep learning.', 'My future starts today!'],
}

const WORD_EMOJI: Record<string, string> = {
  hello: '👋',
  hi: '🙂',
  bye: '👋',
  name: '🏷️',
  cat: '🐱',
  dog: '🐶',
  bird: '🐦',
  fish: '🐟',
  run: '🏃',
  jump: '🦘',
  walk: '🚶',
  sit: '🪑',
  sunny: '☀️',
  rainy: '🌧️',
  hot: '🔥',
  cold: '❄️',
  apple: '🍎',
  banana: '🍌',
  like: '❤️',
  food: '🍽️',
  family: '👨‍👩‍👧',
  friend: '👫',
  school: '🏫',
  teacher: '👩‍🏫',
  animal: '🐾',
  colour: '🎨',
  color: '🎨',
  season: '🍂',
  job: '💼',
  sport: '⚽',
  future: '🔮',
  story: '📚',
  rule: '📏',
  museum: '🏛️',
  holiday: '🎉',
}

/** 课本主题核心词优先，再补本地词库 */
export function wordsForLevel(levelId: LevelId): WordPair[] {
  const fromUnits = unitsForLevel(levelId).flatMap((u) => u.focusWords)
  const unique = [...new Set(fromUnits)]
  const curriculum: WordPair[] = unique.slice(0, 8).map((word, i) => ({
    id: `${levelId.toLowerCase()}_cw${i + 1}`,
    word,
    meaning: word,
    emoji: WORD_EMOJI[word.toLowerCase()] || '📘',
    levelId,
  }))
  const bank = WORD_BANK[levelId] || []
  const seen = new Set(curriculum.map((w) => w.word.toLowerCase()))
  const extra = bank.filter((w) => !seen.has(w.word.toLowerCase()))
  return [...curriculum, ...extra].slice(0, 10)
}

/** 课本主题口语句优先 */
export function speakForLevel(levelId: LevelId): string[] {
  const fromUnits = unitsForLevel(levelId).flatMap((u) => u.speakLines)
  const unique = [...new Set(fromUnits)]
  const bank = SPEAK_BANK[levelId] || []
  return [...unique, ...bank.filter((s) => !unique.includes(s))].slice(0, 8)
}

/** 进入某级时默认打开的绘本（主题对齐） */
export function defaultStoryContentId(levelId: LevelId): string {
  const id = unitsForLevel(levelId).flatMap((u) => u.storybookIds)[0]
  if (id) return `storybooks_${id}`
  return defaultBookForLevel(levelId).contentId
}

/** 从开源主题对标题库抽题（见 `@/assessment/bank`） */
export function assessmentForLevel(levelId: LevelId) {
  return assessmentFromBank(levelId)
}

export { LEVEL_ORDER }
