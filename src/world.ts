export interface TownNpc {
  id: string
  name: string
  role: string
  identityPrompt: string
  plan: string
  x: number
  y: number
  mood: 'curious' | 'excited' | 'suspicious' | 'calm' | 'dramatic'
}
export interface RpgTurnJobRequest {
  scenarioId: string
  directorEvent?: string
  playerAction?: string
  targetNpcId?: string
  turnsCount: number
}
export type Text = [string, string]
export type Translate = (zh: string, en: string) => string
export const literal = (s: string): Text => [s, s]
export const scenarios: Text[] = [
  ['星光小镇 RPG', 'Starlight Town RPG'],
  ['赛博侦探夜城', 'Neon Detective'],
  ['武侠客栈风云', 'Wuxia Inn'],
]
export const landmarks: Text[] = [
  ['麦穗酒馆', 'Wheat Tavern'],
  ['星辉钟楼', 'Star Tower'],
  ['河畔工坊', 'River Workshop'],
  ['月草药铺', 'Moon Herb Shop'],
  ['旅人驿站', 'Travelers’ Inn'],
  ['许愿喷泉', 'Wishing Well'],
]
export const spots = [
  [19, 24],
  [46, 15],
  [87, 28],
  [18, 74],
  [88, 82],
  [40, 47],
]
export const moods: Record<TownNpc['mood'], Text> = {
  curious: ['好奇', 'Curious'],
  calm: ['平静', 'Calm'],
  excited: ['兴奋', 'Excited'],
  suspicious: ['警觉', 'Alert'],
  dramatic: ['激动', 'Stirred'],
}
export const themes = [
  '#ffab71',
  '#79bfff',
  '#d7a0ff',
  '#ffd270',
  '#69e7bd',
  '#d8d2e3',
]
export type Agent = {
  name: Text
  role: Text
  identity: Text
  plan: Text
  item: Text
  mood: TownNpc['mood']
  route: number[][]
}
export const cast: Agent[] = [
  {
    name: ['莉娅', 'Lia'],
    role: ['冒险家', 'Adventurer'],
    identity: [
      '热心的旅行者，喜欢追逐未知的线索。',
      'A kind traveler drawn to the unknown.',
    ],
    plan: ['调查广场上的异响', 'Trace the sound in the square'],
    item: ['星纹罗盘', 'Star compass'],
    mood: 'curious',
    route: [
      [23, 47],
      [29, 48],
      [33, 54],
      [27, 50],
    ],
  },
  {
    name: ['凯文', 'Kevin'],
    role: ['铁匠', 'Smith'],
    identity: [
      '沉稳寡言，能分辨每一种金属。',
      'A quiet expert in rare metals.',
    ],
    plan: ['修复古老的长剑', 'Restore an ancient blade'],
    item: ['锻造锤', 'Forge hammer'],
    mood: 'calm',
    route: [
      [51, 34],
      [47, 36],
      [48, 31],
      [51, 32],
    ],
  },
  {
    name: ['露娜', 'Luna'],
    role: ['占星师', 'Astrologer'],
    identity: [
      '相信星辰会预告小镇的命运。',
      'Reads the fate of the town in the stars.',
    ],
    plan: ['观测异常的星象', 'Read the unusual stars'],
    item: ['星图', 'Star chart'],
    mood: 'excited',
    route: [
      [59, 53],
      [62, 49],
      [67, 49],
      [62, 48],
    ],
  },
  {
    name: ['奥利', 'Ollie'],
    role: ['酒馆老板', 'Innkeeper'],
    identity: [
      '认识每一位常客，守护小镇的秘密。',
      'Knows every regular and keeps their secrets.',
    ],
    plan: ['收集酒馆的传闻', 'Collect tavern rumors'],
    item: ['铜钥匙', 'Brass key'],
    mood: 'dramatic',
    route: [
      [37, 74],
      [39, 69],
      [39, 64],
      [37, 69],
    ],
  },
  {
    name: ['森', 'Sen'],
    role: ['游侠', 'Ranger'],
    identity: [
      '熟悉河谷，警惕陌生人的足迹。',
      'A valley scout wary of unfamiliar tracks.',
    ],
    plan: ['巡视河岸小径', 'Patrol the river trail'],
    item: ['白木弓', 'Ash bow'],
    mood: 'suspicious',
    route: [
      [87, 63],
      [86, 58],
      [89, 54],
      [86, 58],
    ],
  },
  {
    name: ['诺亚', 'Noa'],
    role: ['旅行商人', 'Merchant'],
    identity: [
      '从远方带来消息和宝物。',
      'Brings news and treasures from afar.',
    ],
    plan: ['寻找交易伙伴', 'Find a trading partner'],
    item: ['货箱', 'Trade goods'],
    mood: 'curious',
    route: [
      [72, 49],
      [78, 49],
      [81, 49],
      [78, 49],
    ],
  },
]
export type Branch = {
  title: Text
  intro: Text
  options: Text[]
  outcomes: Text[]
}
export const branches: Branch[] = [
  {
    title: ['神秘流星坠落', 'Meteor strike'],
    intro: [
      '一道紫光划过天际，河边的陨石正发出微弱的脉动。',
      'A violet meteor lands by the river. Its core is pulsing.',
    ],
    options: [
      ['前往河岸调查', 'Search the riverbank'],
      ['请露娜解读星图', 'Ask Luna to read the stars'],
      ['召集居民避难', 'Gather the townsfolk'],
    ],
    outcomes: [
      [
        '你在碎石间发现了一枚温热的星尘。',
        'A warm shard of stardust lies in the rubble.',
      ],
      [
        '露娜指出了钟楼下方隐藏的密室。',
        'Luna locates a hidden chamber under the tower.',
      ],
      [
        '居民们平安抵达酒馆，森留下守夜。',
        'Everyone reaches the tavern safely. Sen stands guard.',
      ],
    ],
  },
  {
    title: ['酒馆失窃案', 'Tavern theft'],
    intro: [
      '酒馆的账本不翼而飞，窗台上有一枚湿漉漉的脚印。',
      'The tavern ledger is missing. A wet footprint marks the sill.',
    ],
    options: [
      ['跟踪脚印', 'Follow the tracks'],
      ['询问奥利', 'Question Ollie'],
      ['在酒馆设伏', 'Set a trap'],
    ],
    outcomes: [
      [
        '脚印通向桥下的暗仓。',
        'The trail leads to a cache beneath the bridge.',
      ],
      [
        '奥利想起了一名戴黑帽的客人。',
        'Ollie remembers a guest in a black hat.',
      ],
      [
        '小偷折返时交出了账本。',
        'The thief returns and hands over the ledger.',
      ],
    ],
  },
  {
    title: ['陌生人来访', 'A stranger arrives'],
    intro: [
      '一位披着斗篷的陌生人走进小镇，手里握着一封密信。',
      'A cloaked visitor enters town holding a sealed letter.',
    ],
    options: [
      ['阅读密信', 'Read the letter'],
      ['邀请来客休息', 'Offer shelter'],
      ['暗中尾随', 'Follow quietly'],
    ],
    outcomes: [
      ['密信揭示了一个被遗忘的约定。', 'The letter reveals a forgotten pact.'],
      [
        '来客赠送了一张旧地图以示感谢。',
        'The visitor gives you an old map in thanks.',
      ],
      [
        '你发现了通往河谷的密道。',
        'You discover a secret path into the valley.',
      ],
    ],
  },
  {
    title: ['广场的回声', 'Echoes in the square'],
    intro: [
      '喷泉边传来奇异的金属声，镇民们纷纷停下脚步。',
      'A strange metallic echo from the fountain stops the town in its tracks.',
    ],
    options: [
      ['检查喷泉', 'Inspect the fountain'],
      ['去钟楼寻找线索', 'Search the tower'],
      ['向居民打听', 'Ask around'],
    ],
    outcomes: [
      ['水底浮现出一枚紫色的碎片。', 'A violet shard glimmers in the water.'],
      ['钟楼的指针停在了午夜。', 'The tower clock is frozen at midnight.'],
      [
        '有人看见一名陌生人经过石桥。',
        'Someone spotted a stranger by the bridge.',
      ],
    ],
  },
]
export const opening: Text[] = [
  branches[3].intro,
  [
    '霓虹灯忽然熄灭，夜城的信号源消失了。',
    'The neon lights go dark. The city signal vanishes.',
  ],
  [
    '客栈外剑光一闪，一封战书钉在了门上。',
    'A blade flashes outside the inn, pinning a challenge to the door.',
  ],
]
export const sayings: Text[] = [
  [
    '你们听到了吗？广场那边好像有什么声音。',
    'Did you hear that sound from the square?',
  ],
  [
    '听起来像金属碰撞的声音，我去看看。',
    'Sounds like metal striking metal. I’ll take a look.',
  ],
  [
    '昨晚的星象很奇怪，也许和这个有关。',
    'The stars looked strange last night. Maybe it’s connected.',
  ],
  [
    '来酒馆坐坐吧，我这儿有些新消息！',
    'Drop by the tavern. I’ve got some news!',
  ],
  [
    '河边发现了一串脚印，不像是镇上的人留下的。',
    'I found tracks by the river. They don’t look local.',
  ],
  ['一路上我都没见到其他商队。', 'I saw no other caravans on the road.'],
]
export const ambient: Text[] = [
  ['我在水里看到一阵闪光！', 'I saw a flash in the water!'],
  [
    '我找到了碎片，上面有奇怪的刻痕。',
    'There are strange notches on this shard.',
  ],
  ['星图上的标记指向河对岸。', 'A mark on my chart points across the river.'],
  [
    '有人在找一张旧地图，你们见过吗？',
    'Someone is looking for an old map. Seen one?',
  ],
  ['桥上很安全，我先过去探路。', 'The bridge is clear. I’ll scout ahead.'],
  ['我的货箱里正好有一份地图。', 'I have a map in my pack.'],
]
export type Entry = { who: number; text: Text; minute: number; score: number }
export type Job = {
  title: Text
  branch?: number
  outcome?: Text
  speaker: number
  turns: number
  action?: Text
  loc?: number
}
export type Result = { job: Job; text: Text; minute: number }
export type World = {
  minute: number
  tick: number
  agents: Agent[]
  log: Entry[]
  memories: Entry[]
  chapter: number
  story: Text[]
  queue: Job[]
  progress: number
  results: Result[]
  destination?: number
}
export function initialWorld(scenario: number): World {
  const minute = [550, 1210, 970][scenario]
  const log = cast
    .slice(0, 5)
    .map((_, i) => ({
      who: i,
      text: sayings[i],
      minute: minute - 8 + i * 2,
      score: 4 + i,
    }))
  if (scenario) log[0].text = opening[scenario]
  return {
    minute,
    tick: 0,
    agents: cast.slice(0, 5),
    log,
    memories: log.map((row, i) => ({ ...row, text: cast[i].plan })),
    chapter: [3, 1, 2][scenario],
    story: [opening[scenario]],
    queue: [],
    progress: 0,
    results: [
      {
        job: {
          title: ['世界初始化', 'World initialized'],
          speaker: 0,
          turns: 1,
        },
        text: opening[scenario],
        minute: minute - 10,
      },
    ],
  }
}
export function clock(m: number) {
  return [Math.floor(m / 60) % 24, m % 60]
    .map((v) => String(v).padStart(2, '0'))
    .join(':')
}
export function position(a: Agent, tick: number) {
  return a.route[Math.floor(tick / 2) % a.route.length]
}
export function advance(w: World): World {
  const tick = w.tick + 1,
    minute = w.minute + 1
  const who = (Math.floor(tick / 3) - 1 + w.agents.length) % w.agents.length
  if (tick % 3) return { ...w, minute, tick }
  const text = (
    Math.floor((tick - 1) / (3 * w.agents.length)) % 2 ? sayings : ambient
  )[who]
  const row = { who, text, minute, score: 3 + (tick % 7) }
  return {
    ...w,
    tick,
    minute,
    log: [...w.log, row],
    memories: [...w.memories, { ...row, text: w.agents[who].plan }],
  }
}
export function work(w: World): World {
  const [job, ...queue] = w.queue
  if (!job) return w
  const progress = w.progress + 1
  if (progress < job.turns * 4) return { ...w, progress }
  const { speaker: who, action } = job,
    minute = w.minute + job.turns
  const agent = w.agents[who]
  const text: Text =
    job.outcome ??
    (job.branch !== undefined
      ? branches[job.branch].intro
      : action
        ? [
            `收到「${action[0]}」。我会先${agent.plan[0]}，再来找你。`,
            `About “${action[1]}”: I’ll ${agent.plan[1].toLowerCase()} and report back.`,
          ]
        : ambient[who])
  const line = { who, minute, text, score: job.branch !== undefined ? 10 : 8 }
  const input = action
    ? [{ ...line, who: -1, text: action, minute: minute - 1 }]
    : []
  const result = { job, minute, text }
  const chapter =
    job.branch ?? (job.outcome ? (w.chapter + 1) % branches.length : w.chapter)
  const follow = job.outcome ? [branches[chapter].intro] : []
  const reflection: Text = [
    `记住了「${job.title[0]}」：${text[0]}`,
    `Remembered “${job.title[1]}”: ${text[1]}`,
  ]
  return {
    ...w,
    minute,
    tick: w.tick + job.turns,
    queue,
    progress: 0,
    chapter,
    story: [...w.story, action ?? job.title, text, ...follow],
    results: [result, ...w.results],
    log: [...w.log, ...input, line],
    memories: [...w.memories, { ...line, text: reflection }],
    agents: w.agents.map((a, i) =>
      i === who
        ? { ...a, mood: job.branch === 1 ? 'suspicious' : 'excited' }
        : a,
    ),
  }
}
