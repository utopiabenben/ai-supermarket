/**
 * 能力测评题库（从「开源对标层」抽取，非沪教牛津原题）
 *
 * 来源说明：
 * - 主题/can-do：`curriculum/shanghaiOxford.ts` 公开 Module·Unit 对齐表
 * - 词汇与情境：Storybooks Canada / African Storybook（CC BY）同主题绘本
 * - 题干与选项：本产品原创编写，用于测 can-do，不复制任何受版权课本正文
 */
import type { AssessmentItem, CompetencyId, LevelId } from '@/types/learning'

export type BankItem = AssessmentItem & {
  competencyId: CompetencyId
  /** 对齐的课程单元 / 绘本来源，便于溯源 */
  source: {
    unitThemes: string[]
    storybookIds?: string[]
    note: string
  }
}

function q(
  partial: Omit<BankItem, 'options'> & {
    options: BankItem['options']
  },
): BankItem {
  return partial
}

/** L1：问候 + 动物（幼小预备 · Storybooks 0008/0004） */
const L1: BankItem[] = [
  q({
    questionId: 'L1_listen_hello',
    levelId: 'L1',
    group: '听音选图',
    competencyId: 'listening',
    prompt: '听到 Hello 时，选哪一个？',
    audioHint: 'Hello!',
    correctId: 'b',
    options: [
      { id: 'a', label: 'Bye-bye', imageEmoji: '👋' },
      { id: 'b', label: 'Hello', imageEmoji: '🙂' },
      { id: 'c', label: 'Sleep', imageEmoji: '😴' },
    ],
    source: {
      unitThemes: ['认识你我 · 问候'],
      storybookIds: ['0008'],
      note: '对齐沪教牛津公开问候主题；原创题',
    },
  }),
  q({
    questionId: 'L1_listen_cat',
    levelId: 'L1',
    group: '听音找动物',
    competencyId: 'listening',
    prompt: '听到 cat，选哪一只动物？',
    audioHint: 'cat',
    correctId: 'a',
    options: [
      { id: 'a', label: 'cat', imageEmoji: '🐱' },
      { id: 'b', label: 'dog', imageEmoji: '🐶' },
      { id: 'c', label: 'bird', imageEmoji: '🐦' },
    ],
    source: {
      unitThemes: ['自然世界 · 动物朋友'],
      storybookIds: ['0004'],
      note: 'Goat, Dog and Cow 同主题动物词；原创题',
    },
  }),
  q({
    questionId: 'L1_vocab_dog',
    levelId: 'L1',
    group: '看图选词',
    competencyId: 'vocab',
    prompt: '这是哪一个英文词？',
    audioHint: 'dog',
    correctId: 'c',
    options: [
      { id: 'a', label: 'fish', imageEmoji: '🐟' },
      { id: 'b', label: 'bird', imageEmoji: '🐦' },
      { id: 'c', label: 'dog', imageEmoji: '🐶' },
    ],
    source: {
      unitThemes: ['自然世界 · 动物朋友'],
      storybookIds: ['0004'],
      note: 'CC BY 绘本动物主题词表对齐',
    },
  }),
  q({
    questionId: 'L1_speak_hi',
    levelId: 'L1',
    group: '情境选句',
    competencyId: 'speaking',
    prompt: '第一次见面，你更想说？',
    audioHint: 'Hi!',
    correctId: 'a',
    options: [
      { id: 'a', label: 'Hi!', imageEmoji: '🙋' },
      { id: 'b', label: 'Go away!', imageEmoji: '🚫' },
      { id: 'c', label: 'I am sleepy.', imageEmoji: '😴' },
    ],
    source: {
      unitThemes: ['认识你我 · 问候'],
      note: 'can-do：愿意跟读简单问候',
    },
  }),
  q({
    questionId: 'L1_listen_bye',
    levelId: 'L1',
    group: '听音选图',
    competencyId: 'listening',
    prompt: '听到 Bye-bye，选哪一个？',
    audioHint: 'Bye-bye!',
    correctId: 'b',
    options: [
      { id: 'a', label: 'Hello', imageEmoji: '🙂' },
      { id: 'b', label: 'Bye-bye', imageEmoji: '👋' },
      { id: 'c', label: 'Thank you', imageEmoji: '🙏' },
    ],
    source: {
      unitThemes: ['认识你我 · 问候'],
      note: '问候主题：道别',
    },
  }),
  q({
    questionId: 'L1_vocab_bird',
    levelId: 'L1',
    group: '听音找动物',
    competencyId: 'vocab',
    prompt: '听到 bird，选哪一只？',
    audioHint: 'bird',
    correctId: 'a',
    options: [
      { id: 'a', label: 'bird', imageEmoji: '🐦' },
      { id: 'b', label: 'cat', imageEmoji: '🐱' },
      { id: 'c', label: 'fish', imageEmoji: '🐟' },
    ],
    source: {
      unitThemes: ['自然世界 · 动物朋友'],
      storybookIds: ['0004'],
      note: '动物主题词',
    },
  }),
  q({
    questionId: 'L1_scene_pet',
    levelId: 'L1',
    group: '迷你情境',
    competencyId: 'listening',
    prompt: 'I see a fish. 选哪一张？',
    audioHint: 'I see a fish.',
    correctId: 'c',
    options: [
      { id: 'a', label: 'dog', imageEmoji: '🐶' },
      { id: 'b', label: 'bird', imageEmoji: '🐦' },
      { id: 'c', label: 'fish', imageEmoji: '🐟' },
    ],
    source: {
      unitThemes: ['自然世界 · 动物朋友'],
      storybookIds: ['0004'],
      note: '短句理解：I see a …',
    },
  }),
  q({
    questionId: 'L1_speak_hello_reply',
    levelId: 'L1',
    group: '情境选句',
    competencyId: 'speaking',
    prompt: '别人说 Hello! 你可以怎么回应？',
    audioHint: 'Hello!',
    correctId: 'b',
    options: [
      { id: 'a', label: 'Good night only', imageEmoji: '🌙' },
      { id: 'b', label: 'Hello!', imageEmoji: '🙂' },
      { id: 'c', label: 'Stop!', imageEmoji: '🛑' },
    ],
    source: {
      unitThemes: ['认识你我 · 问候'],
      note: 'can-do：听到 Hello/Hi 能回应',
    },
  }),
]

/** L2：动作 + 天气（Storybooks 0008/0001） */
const L2: BankItem[] = [
  q({
    questionId: 'L2_listen_run',
    levelId: 'L2',
    group: '听音选动作',
    competencyId: 'listening',
    prompt: '听到 run，选哪一个动作？',
    audioHint: 'run',
    correctId: 'a',
    options: [
      { id: 'a', label: 'run', imageEmoji: '🏃' },
      { id: 'b', label: 'sit', imageEmoji: '🪑' },
      { id: 'c', label: 'sleep', imageEmoji: '😴' },
    ],
    source: {
      unitThemes: ['场所与活动 · 动作指令'],
      storybookIds: ['0008'],
      note: 'What are you doing? 动作主题',
    },
  }),
  q({
    questionId: 'L2_listen_jump',
    levelId: 'L2',
    group: '听音选动作',
    competencyId: 'listening',
    prompt: '听到 jump，选哪一个？',
    audioHint: 'jump',
    correctId: 'b',
    options: [
      { id: 'a', label: 'walk', imageEmoji: '🚶' },
      { id: 'b', label: 'jump', imageEmoji: '🦘' },
      { id: 'c', label: 'sit', imageEmoji: '🪑' },
    ],
    source: {
      unitThemes: ['场所与活动 · 动作指令'],
      storybookIds: ['0008'],
      note: '动作指令 can-do',
    },
  }),
  q({
    questionId: 'L2_weather_sunny',
    levelId: 'L2',
    group: '听音选天气',
    competencyId: 'vocab',
    prompt: '听到 sunny，选哪一张？',
    audioHint: 'sunny',
    correctId: 'a',
    options: [
      { id: 'a', label: 'sunny', imageEmoji: '☀️' },
      { id: 'b', label: 'rainy', imageEmoji: '🌧️' },
      { id: 'c', label: 'cold', imageEmoji: '❄️' },
    ],
    source: {
      unitThemes: ['身边事物 · 天气'],
      note: '天气主题词',
    },
  }),
  q({
    questionId: 'L2_weather_rainy',
    levelId: 'L2',
    group: '看图选词',
    competencyId: 'vocab',
    prompt: '下雨天对应哪个词？',
    audioHint: 'rainy',
    correctId: 'c',
    options: [
      { id: 'a', label: 'hot', imageEmoji: '🔥' },
      { id: 'b', label: 'sunny', imageEmoji: '☀️' },
      { id: 'c', label: 'rainy', imageEmoji: '🌧️' },
    ],
    source: {
      unitThemes: ['身边事物 · 天气'],
      note: 'can-do：听懂 sunny/rainy',
    },
  }),
  q({
    questionId: 'L2_speak_ican',
    levelId: 'L2',
    group: '情境选句',
    competencyId: 'speaking',
    prompt: '想说「我会跑」，选哪一句？',
    audioHint: 'I can run.',
    correctId: 'b',
    options: [
      { id: 'a', label: 'I can sleep.', imageEmoji: '😴' },
      { id: 'b', label: 'I can run.', imageEmoji: '🏃' },
      { id: 'c', label: 'It is rainy.', imageEmoji: '🌧️' },
    ],
    source: {
      unitThemes: ['场所与活动 · 动作指令'],
      storybookIds: ['0008'],
      note: 'speakLine：I can run.',
    },
  }),
  q({
    questionId: 'L2_scene_weather',
    levelId: 'L2',
    group: '迷你情境',
    competencyId: 'listening',
    prompt: 'It is sunny. 选哪一张？',
    audioHint: 'It is sunny.',
    correctId: 'a',
    options: [
      { id: 'a', label: 'sunny', imageEmoji: '☀️' },
      { id: 'b', label: 'rainy', imageEmoji: '🌧️' },
      { id: 'c', label: 'jump', imageEmoji: '🦘' },
    ],
    source: {
      unitThemes: ['身边事物 · 天气'],
      note: '短句 It is …',
    },
  }),
  q({
    questionId: 'L2_listen_walk',
    levelId: 'L2',
    group: '听音选动作',
    competencyId: 'listening',
    prompt: '听到 walk，选哪一个？',
    audioHint: 'walk',
    correctId: 'c',
    options: [
      { id: 'a', label: 'jump', imageEmoji: '🦘' },
      { id: 'b', label: 'run', imageEmoji: '🏃' },
      { id: 'c', label: 'walk', imageEmoji: '🚶' },
    ],
    source: {
      unitThemes: ['场所与活动 · 动作指令'],
      storybookIds: ['0008'],
      note: '动作词 walk',
    },
  }),
  q({
    questionId: 'L2_speak_jump',
    levelId: 'L2',
    group: '情境选句',
    competencyId: 'speaking',
    prompt: '边跳边说，选哪一句？',
    audioHint: 'I can jump.',
    correctId: 'a',
    options: [
      { id: 'a', label: 'I can jump.', imageEmoji: '🦘' },
      { id: 'b', label: 'It is cold.', imageEmoji: '❄️' },
      { id: 'c', label: 'Bye-bye!', imageEmoji: '👋' },
    ],
    source: {
      unitThemes: ['场所与活动 · 动作指令'],
      note: 'can-do：边说边做 jump',
    },
  }),
]

/** L3：食物喜好（Storybooks 0141） */
const L3: BankItem[] = [
  q({
    questionId: 'L3_vocab_apple',
    levelId: 'L3',
    group: '看图选词',
    competencyId: 'vocab',
    prompt: '苹果对应哪个词？',
    audioHint: 'apple',
    correctId: 'b',
    options: [
      { id: 'a', label: 'banana', imageEmoji: '🍌' },
      { id: 'b', label: 'apple', imageEmoji: '🍎' },
      { id: 'c', label: 'bread', imageEmoji: '🍞' },
    ],
    source: {
      unitThemes: ['我喜欢的 · 食物'],
      storybookIds: ['0141'],
      note: '食物主题词',
    },
  }),
  q({
    questionId: 'L3_vocab_banana',
    levelId: 'L3',
    group: '听音选图',
    competencyId: 'listening',
    prompt: '听到 banana，选哪一张？',
    audioHint: 'banana',
    correctId: 'a',
    options: [
      { id: 'a', label: 'banana', imageEmoji: '🍌' },
      { id: 'b', label: 'milk', imageEmoji: '🥛' },
      { id: 'c', label: 'apple', imageEmoji: '🍎' },
    ],
    source: {
      unitThemes: ['我喜欢的 · 食物'],
      note: '食物听辨',
    },
  }),
  q({
    questionId: 'L3_speak_like',
    levelId: 'L3',
    group: '情境选句',
    competencyId: 'speaking',
    prompt: '想说喜欢苹果，选哪一句？',
    audioHint: 'I like apples.',
    correctId: 'c',
    options: [
      { id: 'a', label: 'I can run.', imageEmoji: '🏃' },
      { id: 'b', label: 'It is sunny.', imageEmoji: '☀️' },
      { id: 'c', label: 'I like apples.', imageEmoji: '🍎' },
    ],
    source: {
      unitThemes: ['我喜欢的 · 食物'],
      note: 'can-do：跟读 I like …',
    },
  }),
  q({
    questionId: 'L3_vocab_milk',
    levelId: 'L3',
    group: '看图选词',
    competencyId: 'vocab',
    prompt: '牛奶对应哪个词？',
    audioHint: 'milk',
    correctId: 'a',
    options: [
      { id: 'a', label: 'milk', imageEmoji: '🥛' },
      { id: 'b', label: 'bread', imageEmoji: '🍞' },
      { id: 'c', label: 'banana', imageEmoji: '🍌' },
    ],
    source: {
      unitThemes: ['我喜欢的 · 食物'],
      note: '食物词 milk',
    },
  }),
  q({
    questionId: 'L3_listen_bread',
    levelId: 'L3',
    group: '听音选图',
    competencyId: 'listening',
    prompt: '听到 bread，选哪一张？',
    audioHint: 'bread',
    correctId: 'b',
    options: [
      { id: 'a', label: 'apple', imageEmoji: '🍎' },
      { id: 'b', label: 'bread', imageEmoji: '🍞' },
      { id: 'c', label: 'milk', imageEmoji: '🥛' },
    ],
    source: {
      unitThemes: ['我喜欢的 · 食物'],
      note: '食物听辨 bread',
    },
  }),
  q({
    questionId: 'L3_speak_yummy',
    levelId: 'L3',
    group: '情境选句',
    competencyId: 'speaking',
    prompt: '觉得好吃，选哪一句？',
    audioHint: 'Yummy!',
    correctId: 'a',
    options: [
      { id: 'a', label: 'Yummy!', imageEmoji: '😋' },
      { id: 'b', label: 'Bye-bye!', imageEmoji: '👋' },
      { id: 'c', label: 'I can jump.', imageEmoji: '🦘' },
    ],
    source: {
      unitThemes: ['我喜欢的 · 食物'],
      note: 'speakLine：Yummy!',
    },
  }),
]

function packFromUnits(
  levelId: LevelId,
  specs: Array<{
    id: string
    group: string
    competencyId: CompetencyId
    prompt: string
    audioHint: string
    correct: { id: string; label: string; imageEmoji: string }
    distractors: Array<{ id: string; label: string; imageEmoji: string }>
    themes: string[]
    storybookIds?: string[]
    note: string
  }>,
): BankItem[] {
  return specs.map((s) =>
    q({
      questionId: s.id,
      levelId,
      group: s.group,
      competencyId: s.competencyId,
      prompt: s.prompt,
      audioHint: s.audioHint,
      correctId: s.correct.id,
      options: [s.correct, ...s.distractors],
      source: {
        unitThemes: s.themes,
        storybookIds: s.storybookIds,
        note: s.note,
      },
    }),
  )
}

const L4: BankItem[] = packFromUnits('L4', [
  {
    id: 'L4_hello',
    group: '听音选图',
    competencyId: 'listening',
    prompt: '听到 Hello，选哪一个？',
    audioHint: 'Hello!',
    correct: { id: 'a', label: 'Hello', imageEmoji: '🙂' },
    distractors: [
      { id: 'b', label: 'Goodbye', imageEmoji: '👋' },
      { id: 'c', label: 'Please', imageEmoji: '🙏' },
    ],
    themes: ['认识你我 · 问候'],
    storybookIds: ['0008', '0087'],
    note: '一年级 Module 问候主题对齐',
  },
  {
    id: 'L4_family_mum',
    group: '看图选词',
    competencyId: 'vocab',
    prompt: '家人主题：mum 对应哪张？',
    audioHint: 'mum',
    correct: { id: 'b', label: 'mum', imageEmoji: '👩' },
    distractors: [
      { id: 'a', label: 'friend', imageEmoji: '👫' },
      { id: 'c', label: 'teacher', imageEmoji: '👩‍🏫' },
    ],
    themes: ['我、家人和朋友'],
    note: '家人主题词',
  },
  {
    id: 'L4_speak_name',
    group: '情境选句',
    competencyId: 'speaking',
    prompt: '介绍自己，更合适的是？',
    audioHint: 'My name is …',
    correct: { id: 'a', label: 'My name is …', imageEmoji: '🏷️' },
    distractors: [
      { id: 'b', label: 'Go away!', imageEmoji: '🚫' },
      { id: 'c', label: 'It is rainy.', imageEmoji: '🌧️' },
    ],
    themes: ['认识你我 · 问候'],
    note: 'can-do：询问/回答简单名字',
  },
  {
    id: 'L4_goodbye',
    group: '听音选图',
    competencyId: 'listening',
    prompt: '听到 goodbye，选哪一个？',
    audioHint: 'goodbye',
    correct: { id: 'c', label: 'goodbye', imageEmoji: '👋' },
    distractors: [
      { id: 'a', label: 'hello', imageEmoji: '🙂' },
      { id: 'b', label: 'thank you', imageEmoji: '🙏' },
    ],
    themes: ['认识你我 · 问候'],
    note: '道别',
  },
  {
    id: 'L4_thank',
    group: '情境选句',
    competencyId: 'speaking',
    prompt: '别人帮了你，你说？',
    audioHint: 'Thank you.',
    correct: { id: 'b', label: 'Thank you.', imageEmoji: '🙏' },
    distractors: [
      { id: 'a', label: 'Stop!', imageEmoji: '🛑' },
      { id: 'c', label: 'I can jump.', imageEmoji: '🦘' },
    ],
    themes: ['认识你我 · 问候'],
    note: '礼貌用语 thank',
  },
  {
    id: 'L4_friend',
    group: '看图选词',
    competencyId: 'vocab',
    prompt: 'friend 对应哪张？',
    audioHint: 'friend',
    correct: { id: 'a', label: 'friend', imageEmoji: '👫' },
    distractors: [
      { id: 'b', label: 'mum', imageEmoji: '👩' },
      { id: 'c', label: 'book', imageEmoji: '📖' },
    ],
    themes: ['我、家人和朋友'],
    note: '朋友主题',
  },
])

const L5: BankItem[] = packFromUnits('L5', [
  {
    id: 'L5_school',
    group: '听音选图',
    competencyId: 'listening',
    prompt: '听到 school，选哪一张？',
    audioHint: 'school',
    correct: { id: 'a', label: 'school', imageEmoji: '🏫' },
    distractors: [
      { id: 'b', label: 'park', imageEmoji: '🏞️' },
      { id: 'c', label: 'home', imageEmoji: '🏠' },
    ],
    themes: ['学校与教室'],
    note: '场所词 school',
  },
  {
    id: 'L5_teacher',
    group: '看图选词',
    competencyId: 'vocab',
    prompt: 'teacher 是哪一个？',
    audioHint: 'teacher',
    correct: { id: 'b', label: 'teacher', imageEmoji: '👩‍🏫' },
    distractors: [
      { id: 'a', label: 'doctor', imageEmoji: '🧑‍⚕️' },
      { id: 'c', label: 'friend', imageEmoji: '👫' },
    ],
    themes: ['学校与教室'],
    note: '人物词 teacher',
  },
  {
    id: 'L5_ican_read',
    group: '情境选句',
    competencyId: 'speaking',
    prompt: '想说「我会读」，选哪一句？',
    audioHint: 'I can read.',
    correct: { id: 'c', label: 'I can read.', imageEmoji: '📖' },
    distractors: [
      { id: 'a', label: 'I like milk.', imageEmoji: '🥛' },
      { id: 'b', label: 'It is hot.', imageEmoji: '🔥' },
    ],
    themes: ['能力 I can'],
    storybookIds: ['0087'],
    note: 'I like to read! 主题挂接',
  },
  {
    id: 'L5_animal_duck',
    group: '听音找动物',
    competencyId: 'vocab',
    prompt: '听到 duck，选哪一只？',
    audioHint: 'duck',
    correct: { id: 'a', label: 'duck', imageEmoji: '🦆' },
    distractors: [
      { id: 'b', label: 'cat', imageEmoji: '🐱' },
      { id: 'c', label: 'dog', imageEmoji: '🐶' },
    ],
    themes: ['动物'],
    storybookIds: ['0004'],
    note: '动物主题扩展',
  },
  {
    id: 'L5_sense_see',
    group: '情境选句',
    competencyId: 'listening',
    prompt: 'I can see … 最相关的是？',
    audioHint: 'I can see.',
    correct: { id: 'b', label: 'see', imageEmoji: '👀' },
    distractors: [
      { id: 'a', label: 'run', imageEmoji: '🏃' },
      { id: 'c', label: 'bread', imageEmoji: '🍞' },
    ],
    themes: ['五感'],
    note: '五感表达 see',
  },
  {
    id: 'L5_book',
    group: '看图选词',
    competencyId: 'vocab',
    prompt: 'book 对应哪张？',
    audioHint: 'book',
    correct: { id: 'a', label: 'book', imageEmoji: '📖' },
    distractors: [
      { id: 'b', label: 'bag', imageEmoji: '🎒' },
      { id: 'c', label: 'pen', imageEmoji: '✏️' },
    ],
    themes: ['学校与教室'],
    storybookIds: ['0087'],
    note: '教室用品',
  },
])

const L6: BankItem[] = packFromUnits('L6', [
  {
    id: 'L6_colour_red',
    group: '听音选色',
    competencyId: 'vocab',
    prompt: '听到 red，选哪一个？',
    audioHint: 'red',
    correct: { id: 'a', label: 'red', imageEmoji: '🔴' },
    distractors: [
      { id: 'b', label: 'blue', imageEmoji: '🔵' },
      { id: 'c', label: 'green', imageEmoji: '🟢' },
    ],
    themes: ['颜色与季节'],
    note: '颜色词',
  },
  {
    id: 'L6_season_spring',
    group: '看图选词',
    competencyId: 'vocab',
    prompt: 'spring 更像哪一张？',
    audioHint: 'spring',
    correct: { id: 'b', label: 'spring', imageEmoji: '🌸' },
    distractors: [
      { id: 'a', label: 'winter', imageEmoji: '❄️' },
      { id: 'c', label: 'night', imageEmoji: '🌙' },
    ],
    themes: ['颜色与季节'],
    note: '季节词',
  },
  {
    id: 'L6_place_park',
    group: '听音选图',
    competencyId: 'listening',
    prompt: '听到 park，选哪一张？',
    audioHint: 'park',
    correct: { id: 'c', label: 'park', imageEmoji: '🏞️' },
    distractors: [
      { id: 'a', label: 'school', imageEmoji: '🏫' },
      { id: 'b', label: 'shop', imageEmoji: '🏪' },
    ],
    themes: ['学校与场所'],
    note: '场所阅读',
  },
  {
    id: 'L6_speak_like_colour',
    group: '情境选句',
    competencyId: 'speaking',
    prompt: '想说喜欢红色，选哪一句？',
    audioHint: 'I like red.',
    correct: { id: 'a', label: 'I like red.', imageEmoji: '🔴' },
    distractors: [
      { id: 'b', label: 'I can run.', imageEmoji: '🏃' },
      { id: 'c', label: 'It is a dog.', imageEmoji: '🐶' },
    ],
    themes: ['颜色与季节'],
    note: '喜好 + 颜色',
  },
  {
    id: 'L6_room',
    group: '看图选词',
    competencyId: 'vocab',
    prompt: 'kitchen 对应哪张？',
    audioHint: 'kitchen',
    correct: { id: 'b', label: 'kitchen', imageEmoji: '🍳' },
    distractors: [
      { id: 'a', label: 'bedroom', imageEmoji: '🛏️' },
      { id: 'c', label: 'park', imageEmoji: '🏞️' },
    ],
    themes: ['家中场所'],
    note: '场所词',
  },
  {
    id: 'L6_listen_blue',
    group: '听音选色',
    competencyId: 'listening',
    prompt: '听到 blue，选哪一个？',
    audioHint: 'blue',
    correct: { id: 'c', label: 'blue', imageEmoji: '🔵' },
    distractors: [
      { id: 'a', label: 'red', imageEmoji: '🔴' },
      { id: 'b', label: 'yellow', imageEmoji: '🟡' },
    ],
    themes: ['颜色与季节'],
    note: '颜色听辨',
  },
])

const L7: BankItem[] = packFromUnits('L7', [
  {
    id: 'L7_job_doctor',
    group: '看图选词',
    competencyId: 'vocab',
    prompt: 'doctor 是哪一个？',
    audioHint: 'doctor',
    correct: { id: 'a', label: 'doctor', imageEmoji: '🧑‍⚕️' },
    distractors: [
      { id: 'b', label: 'teacher', imageEmoji: '👩‍🏫' },
      { id: 'c', label: 'driver', imageEmoji: '🧑‍✈️' },
    ],
    themes: ['职业'],
    note: '职业主题',
  },
  {
    id: 'L7_job_firefighter',
    group: '听音选图',
    competencyId: 'listening',
    prompt: '听到 firefighter，选哪一张？',
    audioHint: 'firefighter',
    correct: { id: 'b', label: 'firefighter', imageEmoji: '🧑‍🚒' },
    distractors: [
      { id: 'a', label: 'doctor', imageEmoji: '🧑‍⚕️' },
      { id: 'c', label: 'cook', imageEmoji: '👨‍🍳' },
    ],
    themes: ['职业'],
    note: '社区帮手',
  },
  {
    id: 'L7_speak_help',
    group: '情境选句',
    competencyId: 'speaking',
    prompt: '介绍医生，更合适的是？',
    audioHint: 'Doctors help people.',
    correct: { id: 'c', label: 'Doctors help people.', imageEmoji: '🧑‍⚕️' },
    distractors: [
      { id: 'a', label: 'I like apples.', imageEmoji: '🍎' },
      { id: 'b', label: 'It is sunny.', imageEmoji: '☀️' },
    ],
    themes: ['职业'],
    note: '介绍人物',
  },
  {
    id: 'L7_sport',
    group: '看图选词',
    competencyId: 'vocab',
    prompt: 'football 对应哪张？',
    audioHint: 'football',
    correct: { id: 'a', label: 'football', imageEmoji: '⚽' },
    distractors: [
      { id: 'b', label: 'swim', imageEmoji: '🏊' },
      { id: 'c', label: 'read', imageEmoji: '📖' },
    ],
    themes: ['运动'],
    note: '运动主题',
  },
  {
    id: 'L7_community_shop',
    group: '听音选图',
    competencyId: 'listening',
    prompt: '听到 shop，选哪一张？',
    audioHint: 'shop',
    correct: { id: 'b', label: 'shop', imageEmoji: '🏪' },
    distractors: [
      { id: 'a', label: 'school', imageEmoji: '🏫' },
      { id: 'c', label: 'hospital', imageEmoji: '🏥' },
    ],
    themes: ['社区'],
    note: '社区场所',
  },
  {
    id: 'L7_speak_sport',
    group: '情境选句',
    competencyId: 'speaking',
    prompt: '想说会踢足球，选哪一句？',
    audioHint: 'I play football.',
    correct: { id: 'a', label: 'I play football.', imageEmoji: '⚽' },
    distractors: [
      { id: 'b', label: 'I am a cat.', imageEmoji: '🐱' },
      { id: 'c', label: 'Bye-bye!', imageEmoji: '👋' },
    ],
    themes: ['运动'],
    note: '运动表达',
  },
])

const L8: BankItem[] = packFromUnits('L8', [
  {
    id: 'L8_future',
    group: '情境选句',
    competencyId: 'speaking',
    prompt: '谈未来，更合适的是？',
    audioHint: 'I want to be a scientist.',
    correct: { id: 'b', label: 'I want to be a scientist.', imageEmoji: '🧑‍🔬' },
    distractors: [
      { id: 'a', label: 'I like red.', imageEmoji: '🔴' },
      { id: 'c', label: 'Sit down.', imageEmoji: '🪑' },
    ],
    themes: ['未来的我'],
    storybookIds: ['0110', '0324'],
    note: '未来志向主题',
  },
  {
    id: 'L8_story',
    group: '看图选词',
    competencyId: 'reading',
    prompt: 'story 对应哪张？',
    audioHint: 'story',
    correct: { id: 'a', label: 'story', imageEmoji: '📚' },
    distractors: [
      { id: 'b', label: 'rule', imageEmoji: '📏' },
      { id: 'c', label: 'shop', imageEmoji: '🏪' },
    ],
    themes: ['故事与节日'],
    storybookIds: ['0066', '0315'],
    note: '故事主题',
  },
  {
    id: 'L8_rule',
    group: '听音选图',
    competencyId: 'listening',
    prompt: '听到 rule，选哪一个？',
    audioHint: 'rule',
    correct: { id: 'c', label: 'rule', imageEmoji: '📏' },
    distractors: [
      { id: 'a', label: 'game', imageEmoji: '🎮' },
      { id: 'b', label: 'song', imageEmoji: '🎵' },
    ],
    themes: ['规则与上学'],
    note: '规则主题',
  },
  {
    id: 'L8_museum',
    group: '看图选词',
    competencyId: 'vocab',
    prompt: 'museum 对应哪张？',
    audioHint: 'museum',
    correct: { id: 'b', label: 'museum', imageEmoji: '🏛️' },
    distractors: [
      { id: 'a', label: 'park', imageEmoji: '🏞️' },
      { id: 'c', label: 'kitchen', imageEmoji: '🍳' },
    ],
    themes: ['博物馆、节日与故事'],
    storybookIds: ['0066'],
    note: '拓展场所',
  },
  {
    id: 'L8_speak_rule',
    group: '情境选句',
    competencyId: 'speaking',
    prompt: '谈校规，更合适的是？',
    audioHint: 'We must follow the rules.',
    correct: { id: 'a', label: 'We must follow the rules.', imageEmoji: '✅' },
    distractors: [
      { id: 'b', label: 'I see a cat.', imageEmoji: '🐱' },
      { id: 'c', label: 'Yummy!', imageEmoji: '😋' },
    ],
    themes: ['规则与上学'],
    note: '表达遵守规则',
  },
  {
    id: 'L8_holiday',
    group: '听音选图',
    competencyId: 'listening',
    prompt: '听到 holiday，选哪一张？',
    audioHint: 'holiday',
    correct: { id: 'b', label: 'holiday', imageEmoji: '🎉' },
    distractors: [
      { id: 'a', label: 'homework', imageEmoji: '📝' },
      { id: 'c', label: 'hospital', imageEmoji: '🏥' },
    ],
    themes: ['博物馆、节日与故事'],
    note: '节日主题',
  },
])

export const ASSESSMENT_BANK: Record<LevelId, BankItem[]> = {
  L1,
  L2,
  L3,
  L4,
  L5,
  L6,
  L7,
  L8,
}

/** 打乱选项顺序，但保持 correctId 指向同一选项 id */
function shuffleOptions(item: BankItem): BankItem {
  const opts = [...item.options]
  for (let i = opts.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[opts[i], opts[j]] = [opts[j], opts[i]]
  }
  return { ...item, options: opts }
}

export function assessmentForLevel(levelId: LevelId, opts?: { shuffle?: boolean }): AssessmentItem[] {
  const pack = ASSESSMENT_BANK[levelId] || ASSESSMENT_BANK.L1
  // 默认不每次重排，避免 computed 反复打乱选项；需要时显式 shuffle: true
  const list = opts?.shuffle ? pack.map(shuffleOptions) : pack
  return list.map(({ source: _s, competencyId: _c, ...item }) => ({
    ...item,
    // 保证干扰项不总在固定位置：按 questionId 做稳定置换
    options: stablePermute(item.options, item.questionId),
  }))
}

function stablePermute<T>(arr: T[], seed: string): T[] {
  const out = [...arr]
  let h = 0
  for (let i = 0; i < seed.length; i += 1) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  for (let i = out.length - 1; i > 0; i -= 1) {
    h = (h * 1664525 + 1013904223) >>> 0
    const j = h % (i + 1)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export function assessmentMetaForLevel(levelId: LevelId) {
  const pack = ASSESSMENT_BANK[levelId] || []
  return {
    count: pack.length,
    themes: [...new Set(pack.flatMap((i) => i.source.unitThemes))],
    storybookIds: [...new Set(pack.flatMap((i) => i.source.storybookIds || []))],
    competencies: [...new Set(pack.map((i) => i.competencyId))],
  }
}
