import { art } from './art'
import { useState, useEffect, useRef } from 'react'
import {
  Activity,
  Brain,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clapperboard,
  Clock3,
  CloudRain,
  Download,
  Layers3,
  MessageSquareText,
  Moon,
  Play,
  Plus,
  Sun,
  Users,
  X,
} from 'lucide-react'
import { Face, IconButton, Mood, type StudioProps } from './Stage'
import {
  branches,
  cast,
  clock,
  position,
  themes,
  type Result,
  type Text,
  type World,
  type Translate,
} from './world'

export function Director({
  t,
  w,
  selected,
  select,
  submit,
  turns,
  setTurns,
  rain,
  weather,
  time,
  spawn,
}: StudioProps & {
  setTurns: (n: number) => void
  rain: boolean
  weather: () => void
  time: () => void
  spawn: () => void
}) {
  const night = w.minute % 1440 >= 1080 || w.minute % 1440 < 360
  return (
    <aside className="stack rail">
      <section className="panel roster">
        <div className="heading">
          <h2>
            <Users />
            {t('角色列表', 'Characters')}
            <em>{w.agents.length}</em>
          </h2>
          {w.agents.length < cast.length && (
            <IconButton
              title={t('添加旅行商人', 'Add merchant')}
              onClick={spawn}
            >
              <Plus />
            </IconButton>
          )}
        </div>
        <div className="rows scroll">
          {w.agents.map((a, i) => (
            <button
              className="actor"
              key={i}
              title={t(...a.plan)}
              onClick={() => select(i)}
              aria-pressed={selected === i}
            >
              <span className="portrait">
                <Face id={i} />
                <i />
              </span>
              <span className="actorinfo">
                <strong>{t(...a.name)}</strong>
                <small>{t(...a.role)}</small>
              </span>
              <Mood npc={a} t={t} />
            </button>
          ))}
        </div>
      </section>
      <section className="panel director">
        <div className="heading">
          <h2>
            <Clapperboard />
            {t('导演控制台', 'Director')}
          </h2>
          <label className="turns">
            <select
              aria-label={t('回合数', 'Turns')}
              value={turns}
              onChange={(e) => setTurns(Number(e.target.value))}
            >
              {Array.from({ length: 10 }, (_, i) => (
                <option value={i + 1} key={i}>
                  {t(`${i + 1} 回合`, `${i + 1} turn${i ? 's' : ''}`)}
                </option>
              ))}
            </select>
            <ChevronDown />
          </label>
        </div>
        <div className="events">
          {branches.slice(0, 3).map((event, i) => (
            <button
              className="event"
              style={{
                backgroundImage: `linear-gradient(90deg,#11101cdc 0%, #13121b8a 44%,transparent 83%),url(${art(`event${i}`)})`,
              }}
              key={i}
              onClick={() =>
                submit({
                  title: event.title,
                  branch: i,
                  turns,
                  speaker: [2, 3, 4][i],
                })
              }
            >
              {t(...event.title)}
              <span>
                <Play fill="currentColor" />
              </span>
            </button>
          ))}
        </div>
        <div className="worldcontrols">
          <button onClick={weather}>
            {rain ? <CloudRain /> : <Sun />}
            {rain ? t('雨天', 'Rain') : t('晴天', 'Sunny')}
            <ChevronDown />
          </button>
          <button onClick={time}>
            {night ? <Moon /> : <Clock3 />}
            {night ? t('夜间', 'Night') : t('白天', 'Day')}
            <ChevronDown />
          </button>
        </div>
      </section>
    </aside>
  )
}

function download(w: World, t: Translate, json: boolean) {
  const name = (i: number) =>
    i < 0 ? t('玩家', 'Player') : t(...w.agents[i].name)
  const transcript = w.log.map((row) => ({
    time: clock(row.minute),
    speaker: name(row.who),
    text: t(...row.text),
  }))
  const memories = w.memories.map((row) => ({
    time: clock(row.minute),
    speaker: name(row.who),
    score: row.score,
    text: t(...row.text),
  }))
  const story = w.story.map((line) => t(...line))
  const actors = w.agents.map((a, i) => ({
    name: name(i),
    role: t(...a.role),
    plan: t(...a.plan),
    position: position(a, w.tick),
  }))
  const md =
    `# ${t('小镇编年史', 'Town chronicle')}\n\n${story.join('\n\n')}\n\n## ${t('实时对话', 'Dialogue')}\n\n` +
    transcript
      .map((row) => `- ${row.time} **${row.speaker}**: ${row.text}`)
      .join('\n') +
    `\n\n## ${t('记忆', 'Memories')}\n\n` +
    memories
      .map(
        (row) =>
          `- ${row.time} **${row.speaker}** (${row.score}/10): ${row.text}`,
      )
      .join('\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(
    new Blob(
      [
        json
          ? JSON.stringify({ actors, story, transcript, memories }, null, 2)
          : md,
      ],
      { type: json ? 'application/json' : 'text/markdown' },
    ),
  )
  link.download = `chronicle-${w.tick}.${json ? 'json' : 'md'}`
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
export function Feed({
  t,
  w,
  select,
  inspect,
  cancel,
  playing,
}: {
  t: Translate
  w: World
  select: (i: number) => void
  inspect: (result: Result) => void
  cancel: () => void
  playing: boolean
}) {
  const [memory, showMemory] = useState(false),
    [exporting, showExport] = useState(false)
  const list = useRef<HTMLDivElement>(null),
    menu = useRef<HTMLDivElement>(null)
  const rows = memory ? w.memories : w.log
  useEffect(() => {
    const el = list.current
    if (el) el.scrollTop = el.scrollHeight
  }, [rows, memory])
  useEffect(() => {
    function outside(e: MouseEvent) {
      if (!menu.current?.contains(e.target as Node)) showExport(false)
    }
    document.addEventListener('mousedown', outside)
    return () => document.removeEventListener('mousedown', outside)
  }, [])
  const active = w.queue[0],
    pct = active ? Math.round((100 * w.progress) / (active.turns * 4)) : 100
  const stages: Text[] = [
    ['规划行动', 'Planning'],
    ['角色移动', 'Moving'],
    ['生成对话', 'Dialogue'],
    ['保存记忆', 'Remembering'],
  ]
  return (
    <aside className="stack right">
      <section className="panel feed">
        <div className="tabs">
          <div className="flex h-full">
            <button aria-pressed={!memory} onClick={() => showMemory(false)}>
              <MessageSquareText />
              {t('实时对话', 'Dialogue')}
            </button>
            <button aria-pressed={memory} onClick={() => showMemory(true)}>
              <Brain />
              {t('角色记忆', 'Memories')}
            </button>
          </div>
          <Activity className={playing ? 'text-telemetry' : 'muted'} />
        </div>
        <div className="scroll lines" ref={list}>
          {rows.map((row, i) => (
            <div className="line" key={i}>
              {row.who < 0 ? (
                <span className="me">
                  <Users />
                </span>
              ) : (
                <button
                  onClick={() => select(row.who)}
                  aria-label={
                    t('查看', 'View') + ' ' + t(...w.agents[row.who].name)
                  }
                >
                  <Face id={row.who} size={34} />
                </button>
              )}
              <div className="flex-1 min-w-0">
                <div className="speaker">
                  <b style={{ color: themes[row.who] }}>
                    {row.who < 0
                      ? t('玩家', 'Player')
                      : t(...w.agents[row.who].name)}
                  </b>
                  {memory && (
                    <small className="text-telemetry">
                      {t('重要度', 'Impact')} {row.score}/10
                    </small>
                  )}
                  <time>{clock(row.minute)}</time>
                </div>
                <p>{t(...row.text)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="panel jobs">
        <div className="heading">
          <h2>
            <Layers3 />
            {t('任务队列', 'Task queue')}
            <em>{w.queue.length}</em>
          </h2>
          <div className="export" ref={menu}>
            <button onClick={() => showExport(!exporting)}>
              <Download />
              {t('导出', 'Export')}
              <ChevronDown />
            </button>
            {exporting && (
              <div className="pop">
                {['Markdown', 'JSON'].map((format, i) => (
                  <button
                    key={format}
                    onClick={() => {
                      download(w, t, !!i)
                      showExport(false)
                    }}
                  >
                    {format}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="queue scroll">
          {active ? (
            <div className="job active" role="status">
              <div>
                <Activity />
                {t(...active.title)}
                <IconButton
                  title={t('取消任务', 'Cancel job')}
                  onClick={cancel}
                >
                  <X />
                </IconButton>
              </div>
              <small>
                {t(...stages[w.progress % 4])} ·{' '}
                {Math.floor(w.progress / 4) + 1}/{active.turns}
                <b>{pct}%</b>
              </small>
              <progress
                aria-label={t('任务进度', 'Job progress')}
                value={pct}
                max={100}
              />
            </div>
          ) : (
            <button className="job" onClick={() => inspect(w.results[0])}>
              <div>
                <CheckCircle2 />
                {t(...w.results[0].job.title)}
                <small>{t('已完成', 'Complete')}</small>
              </div>
              <progress
                value="100"
                max="100"
                aria-label={t('任务进度', 'Job progress')}
              />
              <small>
                {clock(w.results[0].minute)}
                <b>100%</b>
              </small>
            </button>
          )}
          {w.queue.slice(1).map((job, i) => (
            <div key={i} className="pending">
              <Clock3 />
              {t(...job.title)}
              <small>{t('等待中', 'Waiting')}</small>
            </div>
          ))}
          {w.results.slice(active ? 0 : 1).map((res, i) => (
            <button className="pending" key={i} onClick={() => inspect(res)}>
              <CheckCircle2 />
              {t(...res.job.title)}
              <time>{clock(res.minute)}</time>
              <ChevronRight />
            </button>
          ))}
        </div>
      </section>
    </aside>
  )
}
