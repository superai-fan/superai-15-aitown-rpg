import { art } from './art'
import { useEffect, useRef, useState } from 'react'
import {
  BookOpen,
  ChevronRight,
  CloudRain,
  Crosshair,
  Map as MapIcon,
  MapPin,
  Maximize,
  Minimize,
  Minus,
  Moon,
  Pencil,
  Plus,
  SendHorizontal,
  Sun,
  Target,
  Users,
  X,
  Backpack,
  LocateFixed,
} from 'lucide-react'
import {
  branches,
  clock,
  landmarks,
  literal,
  moods,
  position,
  spots,
  themes,
  type Translate,
  type World,
  type Job,
  type Agent,
  type Text,
} from './world'

export function Face({ id, size = 40 }: { id: number; size?: number }) {
  return (
    <span
      className="face"
      style={{
        width: size,
        height: size,
        background: `linear-gradient(135deg, ${themes[id]}55, ${themes[id]}18)`,
      }}
    >
      <img src={art(`face${id}`)} alt="" />
    </span>
  )
}
export function IconButton({
  title,
  onClick,
  children,
}: {
  title: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      className="iconbtn"
      onClick={onClick}
      title={title}
      aria-label={title}
    >
      {children}
    </button>
  )
}
export function Mood({ npc, t }: { npc: Agent; t: Translate }) {
  const eyes = {
    curious: '• •',
    calm: '˘ ˘',
    excited: '^ ^',
    suspicious: '¬ ¬',
    dramatic: '° °',
  }
  return (
    <span className="mood">
      <span aria-hidden="true" className={npc.mood}>
        {eyes[npc.mood]}
      </span>
      {t(...moods[npc.mood])}
    </span>
  )
}
export type StudioProps = {
  t: Translate
  w: World
  selected: number
  select: (i: number) => void
  submit: (job: Job) => void
  edit: () => void
  turns: number
}
export type View = 'map' | 'story' | 'cast'
export function Stage({
  t,
  w,
  selected,
  select,
  submit,
  edit,
  turns,
  view,
  setView,
  rain,
  scenario,
  playing,
}: StudioProps & {
  view: View
  setView: (v: View) => void
  rain: boolean
  scenario: number
  playing: boolean
}) {
  const [zoom, setZoom] = useState(1),
    [expanded, expand] = useState(false),
    [place, visit] = useState<number | null>(null)
  const [message, type] = useState('')
  const board = useRef<HTMLDivElement>(null),
    field = useRef<HTMLInputElement>(null)
  const npc = w.agents[selected],
    pos = position(npc, w.tick),
    branch = branches[w.chapter]
  const night = w.minute % 1440 >= 1080 || w.minute % 1440 < 360
  useEffect(() => {
    if (!expanded) return
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') expand(false)
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [expanded])
  useEffect(() => {
    if (board.current) board.current.scrollTop = board.current.scrollHeight
  }, [view, w.story])
  const panel = {
    id: 'active-view',
    role: 'tabpanel',
    'aria-labelledby': `view-${view}`,
    tabIndex: 0,
  }
  const tabs = [
    ['map', MapIcon, t('小镇地图', 'Town map')],
    ['story', BookOpen, t('互动剧情', 'Story')],
    ['cast', Users, t('角色档案', 'Cast')],
  ] as const
  const bubble: Text[] = [
    ['去广场看看！', 'To the square!'],
    ['我去看看。', 'I’ll check.'],
    ['星星在发光…', 'The stars…'],
    ['有新消息！', 'News!'],
    ['有脚印…', 'Tracks…'],
    ['来交易吧！', 'Let’s trade!'],
  ]
  const last = w.log.at(-1)
  const speaking = last && w.tick > 0 ? last.who : 0
  const coordinate = place === null ? pos : spots[place]
  function send() {
    if (!message.trim()) return
    submit({
      title:
        view === 'story'
          ? ['自由行动', 'Free action']
          : ['玩家对话', 'Player dialogue'],
      action: literal(message.trim()),
      speaker: selected,
      turns,
    })
    type('')
  }
  return (
    <main className="middle stack">
      <section className={'panel stage ' + (expanded ? 'expanded' : '')}>
        <div className="tabs">
          <div className="flex h-full" role="tablist" aria-label={t('工作台视图', 'Workspace views')}>
            {tabs.map(([v, Icon, title]) => (
              <button
                key={v}
                role="tab"
                id={`view-${v}`}
                aria-controls="active-view"
                aria-selected={v === view}
                tabIndex={v === view ? 0 : -1}
                onKeyDown={(event) => {
                  const index = tabs.findIndex(([id]) => id === v)
                  const keys: Record<string, number> = {
                    ArrowLeft: (index + tabs.length - 1) % tabs.length,
                    ArrowRight: (index + 1) % tabs.length,
                    Home: 0,
                    End: tabs.length - 1,
                  }
                  if (!Object.hasOwn(keys, event.key)) return
                  event.preventDefault()
                  const next = tabs[keys[event.key]][0]
                  setView(next)
                  document.getElementById(`view-${next}`)?.focus()
                }}
                onClick={() => setView(v)}
              >
                <Icon />
                {title}
              </button>
            ))}
          </div>
          <IconButton
            title={
              expanded
                ? t('退出全屏', 'Exit full screen')
                : t('全屏', 'Full screen')
            }
            onClick={() => expand(!expanded)}
          >
            {expanded ? <Minimize /> : <Maximize />}
          </IconButton>
        </div>
        {view === 'map' ? (
          <div
            {...panel}
            className={
              'map ' +
              (night ? 'night ' : '') +
              (rain ? 'rain ' : '') +
              (playing ? 'playing' : '')
            }
          >
            <div
              className="world"
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: `${coordinate[0]}% ${coordinate[1]}%`,
              }}
            >
              <img
                src={art('town')}
                className={'terrain scene' + scenario}
                alt={t('像素小镇全景', 'Pixel town panorama')}
              />
              <div className="tiles" />
              {landmarks.map((l, i) => (
                <button
                  key={i}
                  className="landmark"
                  style={{ left: spots[i][0] + '%', top: spots[i][1] + '%' }}
                  aria-label={t(...l)}
                  onClick={() => visit(i)}
                >
                  <span>
                    <MapPin />
                    {t(...l)}
                  </span>
                </button>
              ))}
              <svg
                className="trail"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden
              >
                <polyline
                  points={npc.route
                    .map((_, i) =>
                      npc.route[
                        (i + Math.floor(w.tick / 2)) % npc.route.length
                      ].join(','),
                    )
                    .join(' ')}
                  stroke="white"
                  strokeWidth=".48"
                  strokeDasharray=".8 1"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
              {w.agents.map((a, i) => {
                const [x, y] = position(a, w.tick)
                return (
                  <button
                    key={i}
                    aria-label={t('选择', 'Select') + ' ' + t(...a.name)}
                    onClick={() => {
                      select(i)
                      visit(null)
                    }}
                    className={'sprite ' + (selected === i ? 'chosen' : '')}
                    style={{ left: x + '%', top: y + '%' }}
                  >
                    {speaking === i && place === null && (
                      <span className="speech">{t(...bubble[i])}</span>
                    )}
                    <img src={art(`actor${i}`)} alt="" />
                    <span className="nametag">{t(...a.name)}</span>
                  </button>
                )
              })}
            </div>
            <div className="mapHud">
              {rain ? (
                <CloudRain className="text-telemetry" />
              ) : night ? (
                <Moon />
              ) : (
                <Sun className="text-yellow-300" />
              )}
              <b>
                {t(
                  `第 ${1 + Math.floor(w.minute / 1440)} 天`,
                  `Day ${1 + Math.floor(w.minute / 1440)}`,
                )}
              </b>
              <span>{clock(w.minute)}</span>
              <i />
              {rain
                ? t('雨天', 'Rain')
                : night
                  ? t('夜晚', 'Night')
                  : t('晴朗', 'Sunny')}
            </div>
            {place !== null && (
              <div className="place">
                <strong>{t(...landmarks[place])}</strong>
                <button
                  onClick={() => {
                    submit({
                      title: landmarks[place],
                      speaker: selected,
                      turns,
                      outcome: [
                        `${npc.name[0]}到达${landmarks[place][0]}，发现了一张旧纸条。`,
                        `${npc.name[1]} finds a worn note at ${landmarks[place][1]}.`,
                      ],
                    })
                    visit(null)
                  }}
                >
                  {t('调查', 'Explore')}
                  <ChevronRight />
                </button>
                <IconButton
                  title={t('关闭', 'Close')}
                  onClick={() => visit(null)}
                >
                  <X />
                </IconButton>
              </div>
            )}
            <div className="zoom">
              <IconButton
                title={t('放大', 'Zoom in')}
                onClick={() => setZoom(Math.min(2.5, zoom + 0.25))}
              >
                <Plus />
              </IconButton>
              <IconButton
                title={t('缩小', 'Zoom out')}
                onClick={() => setZoom(Math.max(1, zoom - 0.25))}
              >
                <Minus />
              </IconButton>
              <IconButton
                title={t('复位', 'Reset view')}
                onClick={() => {
                  setZoom(1)
                  visit(null)
                }}
              >
                <LocateFixed />
              </IconButton>
            </div>
          </div>
        ) : view === 'story' ? (
          <div {...panel} className="story scroll" ref={board}>
            <div
              className="storybanner"
              style={{
                backgroundImage: `linear-gradient(90deg,#11121af5,transparent),url(${art(`event${w.chapter % 3}`)})`,
              }}
            >
              <small>
                {t('章节', 'CHAPTER')} {String(w.story.length).padStart(2, '0')}
              </small>
              <h2>{t(...branch.title)}</h2>
            </div>
            {w.story.map((line, i) => (
              <p key={i}>{t(...line)}</p>
            ))}
            {branch.options.map((opt, i) => (
              <button
                key={i}
                disabled={!!w.queue.length}
                onClick={() =>
                  submit({
                    title: opt,
                    action: opt,
                    speaker: selected,
                    outcome: branch.outcomes[i],
                    turns,
                  })
                }
              >
                <b>0{i + 1}</b>
                {t(...opt)}
                <ChevronRight />
              </button>
            ))}
          </div>
        ) : (
          <div {...panel} className="castgrid scroll">
            {w.agents.map((a, i) => (
              <button
                key={i}
                onClick={() => select(i)}
                aria-pressed={selected === i}
              >
                <Face id={i} size={56} />
                <h3>
                  {t(...a.name)} · {t(...a.role)}
                </h3>
                <p>{t(...a.identity)}</p>
                <p>
                  <Target />
                  {t(...a.plan)}
                </p>
                <p>
                  <Backpack />
                  {t(...a.item)}
                </p>
                <p>
                  <Crosshair />
                  {position(a, w.tick).join(', ')} · {t(...moods[a.mood])}
                </p>
              </button>
            ))}
          </div>
        )}
      </section>
      <section className="panel details">
        <div className="profile">
          <Face id={selected} size={72} />
          <div className="flex-1 min-w-0">
            <div className="identity">
              <strong>{t(...npc.name)}</strong>
              <span>{t(...npc.role)}</span>
              <Mood npc={npc} t={t} />
              <span className="coords">
                <MapPin />({pos.join(', ')})
              </span>
              <IconButton
                title={t('编辑角色', 'Edit character')}
                onClick={edit}
              >
                <Pencil />
              </IconButton>
            </div>
            <div className="goal">
              <Target />
              {t('当前目标', 'Goal')}
              <b>{t(...npc.plan)}</b>
            </div>
            <div className="goal">
              <Backpack />
              {t('随身物品', 'Inventory')}
              <b>{t(...npc.item)}</b>
            </div>
          </div>
        </div>
        <form
          className="composer"
          onSubmit={(e) => {
            e.preventDefault()
            send()
          }}
        >
          <input
            ref={field}
            value={message}
            onChange={(e) => type(e.target.value)}
            maxLength={220}
            placeholder={
              view === 'story'
                ? t('输入你的行动…', 'Write your action…')
                : t(
                    `对${npc.name[0]}说点什么…`,
                    `Say something to ${npc.name[1]}…`,
                  )
            }
            aria-label={t('玩家输入', 'Player input')}
          />
          <button className="primary" aria-label={t('发送', 'Send')}>
            <SendHorizontal />
            {t('发送', 'Send')}
          </button>
        </form>
      </section>
    </main>
  )
}
