import type { BookContent, BookPage, LevelId, SceneProp } from '@/types/learning'

function prop(
  id: string,
  value: string,
  x: number,
  y: number,
  size: number,
  anim: SceneProp['anim'] = 'none',
  extra: Partial<SceneProp> = {},
): SceneProp {
  return { id, kind: 'emoji', value, x, y, size, anim, ...extra }
}

function pages(list: Omit<BookPage, 'page'>[]): BookPage[] {
  return list.map((p, i) => ({ ...p, page: i + 1 }))
}

/** 多等级生动绘本库：场景化插画 + 短故事（白名单 Mock，商用前核验授权） */
export const BOOKS: BookContent[] = [
  {
    contentId: 'book_animal_friends',
    title: 'Animal Friends',
    subtitle: '小狐狸找朋友',
    author: 'AI Smart Demo',
    illustrator: 'Scene Studio',
    source: 'Mock whitelist · Book Dash style',
    license: 'CC-BY mock（商用前须逐本核验）',
    levelId: 'L1',
    theme: '动物与问候',
    coverEmoji: '🦊',
    format: 'pages',
    pages: pages([
      {
        text: 'Hello! I am Fox.',
        cnHint: '你好！我是小狐狸。',
        hotspotWords: ['Hello', 'Fox'],
        scene: {
          sky: ['#9ad8ff', '#e8f4ff'],
          ground: '#8fd48a',
          sun: true,
          clouds: true,
          props: [
            prop('fox', '🦊', 48, 58, 88, 'bounce'),
            prop('flower1', '🌼', 18, 72, 28, 'sway'),
            prop('flower2', '🌸', 78, 74, 26, 'sway'),
          ],
        },
      },
      {
        text: 'Hello, cat!',
        cnHint: '你好，小猫！',
        hotspotWords: ['cat'],
        scene: {
          sky: ['#a8e0ff', '#fff6e8'],
          ground: '#95d98f',
          sun: true,
          clouds: true,
          props: [
            prop('fox', '🦊', 28, 58, 78, 'wiggle'),
            prop('cat', '🐱', 68, 56, 82, 'bounce'),
            prop('ball', '🧶', 52, 78, 24, 'float'),
          ],
        },
      },
      {
        text: 'Hello, dog!',
        cnHint: '你好，小狗！',
        hotspotWords: ['dog'],
        scene: {
          sky: ['#b6e7ff', '#ffe9d6'],
          ground: '#9adb93',
          sun: true,
          clouds: true,
          props: [
            prop('fox', '🦊', 22, 58, 72, 'none'),
            prop('cat', '🐱', 42, 60, 70, 'none'),
            prop('dog', '🐶', 70, 54, 86, 'bounce'),
            prop('bone', '🦴', 82, 78, 22, 'float'),
          ],
        },
      },
      {
        text: 'Hello, bird!',
        cnHint: '你好，小鸟！',
        hotspotWords: ['bird'],
        scene: {
          sky: ['#89d2ff', '#dff3ff'],
          ground: '#8fd48a',
          sun: true,
          clouds: true,
          props: [
            prop('tree', '🌳', 18, 48, 90, 'sway'),
            prop('bird', '🐦', 55, 28, 48, 'float'),
            prop('fox', '🦊', 70, 60, 70, 'wiggle'),
          ],
        },
      },
      {
        text: 'We play together.',
        cnHint: '我们一起玩。',
        scene: {
          sky: ['#9ad8ff', '#ffe8f4'],
          ground: '#8fd48a',
          sun: true,
          clouds: true,
          props: [
            prop('fox', '🦊', 22, 58, 70, 'bounce'),
            prop('cat', '🐱', 42, 60, 68, 'bounce'),
            prop('dog', '🐶', 62, 56, 72, 'bounce'),
            prop('bird', '🐦', 78, 30, 40, 'float'),
            prop('ball', '⚽', 50, 78, 30, 'wiggle'),
          ],
        },
      },
      {
        text: 'We are friends!',
        cnHint: '我们是好朋友！',
        hotspotWords: ['friends'],
        scene: {
          sky: ['#ffd6f0', '#c9e8ff'],
          ground: '#9adb93',
          sun: true,
          stars: true,
          props: [
            prop('heart', '💖', 50, 22, 42, 'pulse'),
            prop('fox', '🦊', 28, 58, 74, 'bounce'),
            prop('cat', '🐱', 50, 56, 74, 'bounce'),
            prop('dog', '🐶', 72, 58, 74, 'bounce'),
          ],
        },
      },
    ]),
    quiz: {
      questionId: 'book_animal_q1',
      prompt: '故事里谁先说 Hello？',
      options: ['Fox 小狐狸', 'Car 汽车', 'Cake 蛋糕'],
      correctIndex: 0,
    },
  },
  {
    contentId: 'book_my_family',
    title: 'My Family',
    subtitle: '这是我的家',
    author: 'AI Smart Demo',
    illustrator: 'Scene Studio',
    source: 'Mock whitelist',
    license: 'CC-BY mock',
    levelId: 'L1',
    theme: '家庭',
    coverEmoji: '🏠',
    pages: pages([
      {
        text: 'This is my home.',
        cnHint: '这是我的家。',
        scene: {
          sky: ['#87ceeb', '#fff1d6'],
          ground: '#7ecf7a',
          sun: true,
          clouds: true,
          props: [
            prop('house', '🏠', 50, 48, 110, 'none'),
            prop('tree', '🌳', 18, 52, 70, 'sway'),
            prop('kid', '👧', 78, 62, 56, 'bounce'),
          ],
        },
      },
      {
        text: 'This is my mum.',
        cnHint: '这是我的妈妈。',
        hotspotWords: ['mum'],
        scene: {
          sky: ['#b7e4ff', '#ffe8f2'],
          ground: '#efe0c8',
          props: [
            prop('sofa', '🛋️', 50, 70, 70, 'none'),
            prop('mum', '👩', 42, 48, 78, 'wiggle'),
            prop('kid', '👧', 62, 52, 64, 'bounce'),
            prop('heart', '💕', 52, 24, 30, 'pulse'),
          ],
        },
      },
      {
        text: 'This is my dad.',
        cnHint: '这是我的爸爸。',
        hotspotWords: ['dad'],
        scene: {
          sky: ['#b7e4ff', '#e8fff2'],
          ground: '#efe0c8',
          props: [
            prop('dad', '👨', 38, 48, 80, 'wiggle'),
            prop('kid', '👧', 60, 52, 64, 'bounce'),
            prop('ball', '⚽', 78, 72, 28, 'float'),
          ],
        },
      },
      {
        text: 'This is my family.',
        cnHint: '这是我的家人。',
        hotspotWords: ['family'],
        scene: {
          sky: ['#ffd9e8', '#c9e8ff'],
          ground: '#efe0c8',
          sun: true,
          props: [
            prop('mum', '👩', 28, 50, 70, 'none'),
            prop('dad', '👨', 48, 48, 74, 'none'),
            prop('kid', '👧', 68, 52, 66, 'bounce'),
            prop('home', '🏠', 85, 30, 40, 'float'),
          ],
        },
      },
      {
        text: 'I love my family!',
        cnHint: '我爱我的家人！',
        scene: {
          sky: ['#ffcce0', '#ffe9b0'],
          ground: '#efe0c8',
          stars: true,
          props: [
            prop('heart', '❤️', 50, 28, 48, 'pulse'),
            prop('mum', '👩', 30, 55, 68, 'bounce'),
            prop('dad', '👨', 50, 52, 72, 'bounce'),
            prop('kid', '👧', 70, 55, 66, 'bounce'),
          ],
        },
      },
    ]),
    quiz: {
      questionId: 'book_family_q1',
      prompt: '故事最后一句是什么？',
      options: ['I love my family!', 'I love my car!', 'I love cake!'],
      correctIndex: 0,
    },
  },
  {
    contentId: 'book_sunny_park',
    title: 'Sunny Park',
    subtitle: '公园里的一天',
    author: 'AI Smart Demo',
    illustrator: 'Scene Studio',
    source: 'Mock whitelist',
    license: 'CC-BY mock',
    levelId: 'L2',
    theme: '公园与动作',
    coverEmoji: '🏞️',
    pages: pages([
      {
        text: 'It is a sunny day.',
        cnHint: '今天是晴天。',
        hotspotWords: ['sunny'],
        scene: {
          sky: ['#4db7ff', '#c8ecff'],
          ground: '#6fcf6a',
          sun: true,
          clouds: true,
          props: [prop('kid', '🧒', 50, 60, 70, 'bounce'), prop('kite', '🪁', 72, 28, 48, 'float')],
        },
      },
      {
        text: 'I run in the park.',
        cnHint: '我在公园里跑。',
        hotspotWords: ['run', 'park'],
        scene: {
          sky: ['#6ec8ff', '#e7f7ff'],
          ground: '#6fcf6a',
          sun: true,
          props: [
            prop('tree1', '🌴', 15, 45, 80, 'sway'),
            prop('tree2', '🌳', 85, 48, 70, 'sway'),
            prop('kid', '🧒', 48, 58, 72, 'wiggle'),
          ],
        },
      },
      {
        text: 'I jump and clap.',
        cnHint: '我跳一跳，拍拍手。',
        hotspotWords: ['jump', 'clap'],
        scene: {
          sky: ['#8fd6ff', '#fff0d2'],
          ground: '#7ad575',
          sun: true,
          props: [
            prop('kid', '🧒', 50, 50, 80, 'bounce'),
            prop('star', '✨', 30, 28, 32, 'pulse'),
            prop('star2', '✨', 72, 26, 28, 'pulse'),
          ],
        },
      },
      {
        text: 'I see a big butterfly.',
        cnHint: '我看见一只大蝴蝶。',
        hotspotWords: ['butterfly'],
        scene: {
          sky: ['#9adfff', '#ffe8f8'],
          ground: '#7ad575',
          sun: true,
          clouds: true,
          props: [
            prop('kid', '🧒', 30, 58, 68, 'none'),
            prop('bf', '🦋', 60, 36, 56, 'float'),
            prop('flower', '🌺', 78, 70, 36, 'sway'),
          ],
        },
      },
      {
        text: 'What a happy day!',
        cnHint: '多么开心的一天！',
        scene: {
          sky: ['#ffd0ea', '#b8e7ff'],
          ground: '#7ad575',
          sun: true,
          stars: true,
          props: [
            prop('kid', '🧒', 50, 55, 78, 'bounce'),
            prop('sunface', '🌞', 78, 22, 44, 'pulse'),
            prop('heart', '💛', 28, 30, 34, 'float'),
          ],
        },
      },
    ]),
    quiz: {
      questionId: 'book_park_q1',
      prompt: '孩子在公园里看见了什么？',
      options: ['butterfly 蝴蝶', 'shark 鲨鱼', 'snow 雪'],
      correctIndex: 0,
    },
  },
  {
    contentId: 'book_little_chef',
    title: 'Little Chef',
    subtitle: '小小厨师',
    author: 'AI Smart Demo',
    illustrator: 'Scene Studio',
    source: 'Mock whitelist',
    license: 'CC-BY mock',
    levelId: 'L3',
    theme: '食物与厨房',
    coverEmoji: '👨‍🍳',
    pages: pages([
      {
        text: 'I am a little chef.',
        cnHint: '我是小小厨师。',
        scene: {
          sky: ['#ffe0b8', '#fff6e8'],
          ground: '#f0d7b0',
          props: [
            prop('chef', '🧑‍🍳', 50, 52, 90, 'bounce'),
            prop('hat', '👒', 72, 30, 34, 'float'),
          ],
        },
      },
      {
        text: 'I wash the apples.',
        cnHint: '我洗苹果。',
        hotspotWords: ['apples'],
        scene: {
          sky: ['#d8f4ff', '#fff'],
          ground: '#efe0c8',
          props: [
            prop('sink', '🚰', 30, 55, 60, 'none'),
            prop('apple1', '🍎', 55, 50, 48, 'wiggle'),
            prop('apple2', '🍎', 70, 58, 40, 'bounce'),
            prop('chef', '🧑‍🍳', 85, 45, 55, 'none'),
          ],
        },
      },
      {
        text: 'I cut the bananas.',
        cnHint: '我切香蕉。',
        hotspotWords: ['bananas'],
        scene: {
          sky: ['#fff3c9', '#fff'],
          ground: '#efe0c8',
          props: [
            prop('board', '🪵', 50, 70, 70, 'none'),
            prop('banana', '🍌', 48, 48, 56, 'wiggle'),
            prop('chef', '🧑‍🍳', 78, 45, 58, 'none'),
          ],
        },
      },
      {
        text: 'Yummy fruit salad!',
        cnHint: '好吃的水果沙拉！',
        scene: {
          sky: ['#ffd6e8', '#e0fff0'],
          ground: '#efe0c8',
          stars: true,
          props: [
            prop('bowl', '🥗', 50, 52, 90, 'pulse'),
            prop('chef', '🧑‍🍳', 22, 55, 60, 'bounce'),
            prop('yum', '😋', 78, 30, 40, 'float'),
          ],
        },
      },
    ]),
    quiz: {
      questionId: 'book_chef_q1',
      prompt: '最后做出了什么？',
      options: ['fruit salad', 'pizza', 'soup'],
      correctIndex: 0,
    },
  },
  {
    contentId: 'book_space_trip',
    title: 'Space Trip',
    subtitle: '小小太空旅行',
    author: 'AI Smart Demo',
    illustrator: 'Scene Studio',
    source: 'Mock whitelist',
    license: 'CC-BY mock',
    levelId: 'L4',
    theme: '太空想象',
    coverEmoji: '🚀',
    pages: pages([
      {
        text: 'Blast off! We go to space.',
        cnHint: '发射！我们去太空。',
        hotspotWords: ['space'],
        scene: {
          sky: ['#1a1a4a', '#3a2a7a'],
          ground: '#2a2a55',
          moon: true,
          stars: true,
          props: [prop('rocket', '🚀', 50, 55, 90, 'bounce'), prop('earth', '🌍', 18, 70, 40, 'float')],
        },
      },
      {
        text: 'I see the moon.',
        cnHint: '我看见月亮。',
        hotspotWords: ['moon'],
        scene: {
          sky: ['#15153f', '#2d2466'],
          ground: '#22224a',
          moon: true,
          stars: true,
          props: [prop('moonface', '🌝', 70, 30, 70, 'pulse'), prop('kid', '🧑‍🚀', 35, 58, 70, 'float')],
        },
      },
      {
        text: 'The stars are bright.',
        cnHint: '星星好亮。',
        hotspotWords: ['stars'],
        scene: {
          sky: ['#0d0d30', '#2a1f5c'],
          ground: '#1a1a40',
          stars: true,
          props: [
            prop('s1', '⭐', 20, 25, 30, 'pulse'),
            prop('s2', '🌟', 50, 18, 40, 'float'),
            prop('s3', '✨', 75, 30, 28, 'pulse'),
            prop('kid', '🧑‍🚀', 48, 60, 68, 'float'),
          ],
        },
      },
      {
        text: 'What an amazing trip!',
        cnHint: '多么奇妙的旅行！',
        scene: {
          sky: ['#1b1048', '#4a2880'],
          ground: '#241a50',
          stars: true,
          moon: true,
          props: [
            prop('rocket', '🚀', 40, 50, 80, 'wiggle'),
            prop('planet', '🪐', 75, 28, 56, 'float'),
            prop('heart', '💜', 25, 30, 32, 'pulse'),
          ],
        },
      },
    ]),
    quiz: {
      questionId: 'book_space_q1',
      prompt: '故事里去了哪里？',
      options: ['space 太空', 'beach 海滩', 'school 学校'],
      correctIndex: 0,
    },
  },
  {
    contentId: 'book_school_day',
    title: 'My School Day',
    subtitle: '我的上学日',
    author: 'AI Smart Demo',
    illustrator: 'Scene Studio',
    source: 'Mock whitelist',
    license: 'CC-BY mock',
    levelId: 'L5',
    theme: '学校日常',
    coverEmoji: '🏫',
    pages: pages([
      {
        text: 'I go to school in the morning.',
        cnHint: '早上我去学校。',
        scene: {
          sky: ['#87ceeb', '#ffe7b8'],
          ground: '#8bc34a',
          sun: true,
          clouds: true,
          props: [
            prop('school', '🏫', 70, 45, 90, 'none'),
            prop('kid', '🎒', 30, 58, 70, 'bounce'),
            prop('bus', '🚌', 48, 70, 48, 'wiggle'),
          ],
        },
      },
      {
        text: 'I read a book in class.',
        cnHint: '我在教室里看书。',
        hotspotWords: ['read', 'book'],
        scene: {
          sky: ['#fff5e0', '#e8f4ff'],
          ground: '#efe0c8',
          props: [
            prop('desk', '🪑', 50, 70, 50, 'none'),
            prop('book', '📖', 48, 48, 60, 'float'),
            prop('kid', '👧', 30, 52, 64, 'none'),
          ],
        },
      },
      {
        text: 'I write my name carefully.',
        cnHint: '我认真写下自己的名字。',
        hotspotWords: ['write'],
        scene: {
          sky: ['#eef6ff', '#fff'],
          ground: '#efe0c8',
          props: [
            prop('pencil', '✏️', 55, 45, 70, 'wiggle'),
            prop('paper', '📄', 40, 58, 55, 'none'),
            prop('kid', '🧒', 22, 52, 60, 'none'),
          ],
        },
      },
      {
        text: 'I share snacks with friends.',
        cnHint: '我和朋友分享点心。',
        scene: {
          sky: ['#ffe8f0', '#e8fff4'],
          ground: '#efe0c8',
          props: [
            prop('a', '👧', 30, 55, 60, 'bounce'),
            prop('b', '👦', 55, 55, 60, 'bounce'),
            prop('snack', '🍪', 42, 40, 40, 'float'),
            prop('apple', '🍎', 68, 42, 36, 'float'),
          ],
        },
      },
    ]),
    quiz: {
      questionId: 'book_school_q1',
      prompt: '孩子在课堂上做了什么？',
      options: ['read a book', 'sleep all day', 'fly a plane'],
      correctIndex: 0,
    },
  },
  {
    contentId: 'book_rainy_adventure',
    title: 'Rainy Adventure',
    subtitle: '雨天大冒险',
    author: 'AI Smart Demo',
    illustrator: 'Scene Studio',
    source: 'Mock whitelist',
    license: 'CC-BY mock',
    levelId: 'L6',
    theme: '天气与冒险',
    coverEmoji: '🌧️',
    pages: pages([
      {
        text: 'Look! It is raining outside.',
        cnHint: '看！外面下雨了。',
        hotspotWords: ['raining'],
        scene: {
          sky: ['#7a8fa8', '#b8c8d8'],
          ground: '#5a8f5a',
          clouds: true,
          props: [
            prop('cloud', '☁️', 30, 22, 50, 'float'),
            prop('cloud2', '☁️', 65, 18, 55, 'float'),
            prop('rain', '💧', 40, 40, 28, 'bounce'),
            prop('rain2', '💧', 55, 45, 24, 'bounce'),
            prop('kid', '🧒', 50, 62, 64, 'none'),
          ],
        },
      },
      {
        text: 'I put on my yellow boots.',
        cnHint: '我穿上黄色雨靴。',
        hotspotWords: ['boots'],
        scene: {
          sky: ['#90a4b8', '#d0dce8'],
          ground: '#6a9a6a',
          props: [
            prop('boot1', '🥾', 40, 60, 50, 'wiggle'),
            prop('boot2', '🥾', 58, 60, 50, 'wiggle'),
            prop('kid', '🧒', 70, 45, 58, 'none'),
          ],
        },
      },
      {
        text: 'We splash in the puddles!',
        cnHint: '我们踩水坑！',
        hotspotWords: ['splash', 'puddles'],
        scene: {
          sky: ['#88a0b8', '#c5d6e6'],
          ground: '#5f955f',
          props: [
            prop('kid1', '👧', 35, 52, 64, 'bounce'),
            prop('kid2', '👦', 60, 52, 64, 'bounce'),
            prop('splash', '💦', 48, 70, 40, 'pulse'),
            prop('umbrella', '☂️', 78, 35, 44, 'sway'),
          ],
        },
      },
      {
        text: 'Then the rainbow comes out.',
        cnHint: '然后彩虹出来了。',
        hotspotWords: ['rainbow'],
        scene: {
          sky: ['#9ad0ff', '#ffe0f0'],
          ground: '#7ad575',
          sun: true,
          props: [
            prop('rainbow', '🌈', 50, 28, 90, 'pulse'),
            prop('kid', '🧒', 50, 62, 68, 'bounce'),
            prop('heart', '💖', 78, 50, 30, 'float'),
          ],
        },
      },
    ]),
    quiz: {
      questionId: 'book_rain_q1',
      prompt: '雨后出现了什么？',
      options: ['rainbow 彩虹', 'snowman 雪人', 'desert 沙漠'],
      correctIndex: 0,
    },
  },
  {
    contentId: 'book_city_helpers',
    title: 'City Helpers',
    subtitle: '城市里的帮手',
    author: 'AI Smart Demo',
    illustrator: 'Scene Studio',
    source: 'Mock whitelist',
    license: 'CC-BY mock',
    levelId: 'L7',
    theme: '社区职业',
    coverEmoji: '🏙️',
    pages: pages([
      {
        text: 'Our city has many helpers.',
        cnHint: '我们的城市有很多帮手。',
        scene: {
          sky: ['#87ceeb', '#ffe9c8'],
          ground: '#9e9e9e',
          sun: true,
          clouds: true,
          props: [
            prop('city', '🏙️', 50, 45, 100, 'none'),
            prop('kid', '🧒', 22, 62, 50, 'bounce'),
          ],
        },
      },
      {
        text: 'Doctors help sick people.',
        cnHint: '医生帮助生病的人。',
        hotspotWords: ['Doctors'],
        scene: {
          sky: ['#e8f4ff', '#fff'],
          ground: '#efe0c8',
          props: [
            prop('doc', '🧑‍⚕️', 45, 50, 80, 'wiggle'),
            prop('cross', '⛑️', 70, 35, 40, 'pulse'),
            prop('heart', '❤️', 30, 35, 34, 'float'),
          ],
        },
      },
      {
        text: 'Firefighters keep us safe.',
        cnHint: '消防员保护我们安全。',
        hotspotWords: ['Firefighters'],
        scene: {
          sky: ['#ffd4a8', '#fff0e0'],
          ground: '#b0b0b0',
          props: [
            prop('ff', '🧑‍🚒', 40, 50, 78, 'bounce'),
            prop('truck', '🚒', 70, 58, 70, 'wiggle'),
          ],
        },
      },
      {
        text: 'Teachers help us learn.',
        cnHint: '老师帮助我们学习。',
        hotspotWords: ['Teachers'],
        scene: {
          sky: ['#e8fff0', '#fff'],
          ground: '#efe0c8',
          props: [
            prop('teacher', '👩‍🏫', 40, 48, 78, 'none'),
            prop('board', '📝', 70, 48, 55, 'float'),
            prop('kids', '👧', 22, 60, 50, 'bounce'),
          ],
        },
      },
      {
        text: 'Thank you, city helpers!',
        cnHint: '谢谢你们，城市帮手！',
        scene: {
          sky: ['#ffd6e8', '#c9e8ff'],
          ground: '#9e9e9e',
          sun: true,
          stars: true,
          props: [
            prop('doc', '🧑‍⚕️', 25, 55, 55, 'bounce'),
            prop('ff', '🧑‍🚒', 50, 52, 58, 'bounce'),
            prop('tea', '👩‍🏫', 75, 55, 55, 'bounce'),
            prop('thanks', '🙏', 50, 25, 40, 'pulse'),
          ],
        },
      },
    ]),
    quiz: {
      questionId: 'book_city_q1',
      prompt: '谁 keep us safe？',
      options: ['Firefighters', 'Sharks', 'Robots only'],
      correctIndex: 0,
    },
  },
  {
    contentId: 'book_future_me',
    title: 'Future Me',
    subtitle: '未来的我',
    author: 'AI Smart Demo',
    illustrator: 'Scene Studio',
    source: 'Mock whitelist',
    license: 'CC-BY mock',
    levelId: 'L8',
    theme: '梦想与表达',
    coverEmoji: '🌟',
    pages: pages([
      {
        text: 'I wonder who I will be.',
        cnHint: '我想知道未来的我会成为谁。',
        scene: {
          sky: ['#b8a0ff', '#ffe0f0'],
          ground: '#d8c8f0',
          stars: true,
          props: [
            prop('kid', '🧒', 50, 58, 74, 'bounce'),
            prop('think', '💭', 70, 30, 48, 'float'),
          ],
        },
      },
      {
        text: 'Maybe I will be a scientist.',
        cnHint: '也许我会成为科学家。',
        hotspotWords: ['scientist'],
        scene: {
          sky: ['#c8e8ff', '#e8fff4'],
          ground: '#d0e8d8',
          props: [
            prop('sci', '🧑‍🔬', 48, 50, 85, 'wiggle'),
            prop('flask', '🧪', 72, 40, 44, 'float'),
            prop('atom', '⚛️', 25, 30, 40, 'pulse'),
          ],
        },
      },
      {
        text: 'Maybe I will write stories.',
        cnHint: '也许我会写故事。',
        hotspotWords: ['write', 'stories'],
        scene: {
          sky: ['#ffe8c8', '#fff'],
          ground: '#efe0c8',
          props: [
            prop('writer', '✍️', 45, 48, 70, 'wiggle'),
            prop('book', '📚', 70, 50, 55, 'float'),
            prop('star', '🌟', 28, 28, 36, 'pulse'),
          ],
        },
      },
      {
        text: 'I will keep learning every day.',
        cnHint: '我会每天坚持学习。',
        scene: {
          sky: ['#9ad8ff', '#ffe9b0'],
          ground: '#8fd48a',
          sun: true,
          clouds: true,
          props: [
            prop('kid', '🧒', 50, 55, 78, 'bounce'),
            prop('path', '🛤️', 50, 78, 80, 'none'),
            prop('flag', '🏁', 78, 40, 40, 'float'),
          ],
        },
      },
      {
        text: 'My future starts with today!',
        cnHint: '我的未来从今天开始！',
        scene: {
          sky: ['#ffd0ea', '#b8e0ff'],
          ground: '#8fd48a',
          sun: true,
          stars: true,
          props: [
            prop('kid', '🧒', 50, 55, 80, 'bounce'),
            prop('rocket', '🚀', 75, 30, 50, 'float'),
            prop('heart', '💖', 25, 30, 36, 'pulse'),
            prop('star', '⭐', 50, 22, 34, 'pulse'),
          ],
        },
      },
    ]),
    quiz: {
      questionId: 'book_future_q1',
      prompt: '故事鼓励我们怎样？',
      options: ['keep learning every day', 'never try new things', 'only sleep'],
      correctIndex: 0,
    },
  },
]

export function booksForLevel(levelId: LevelId) {
  return BOOKS.filter((b) => b.levelId === levelId)
}

export function getBook(contentId: string) {
  return BOOKS.find((b) => b.contentId === contentId) ?? null
}

export function defaultBookForLevel(levelId: LevelId) {
  return booksForLevel(levelId)[0] ?? BOOKS[0]
}
