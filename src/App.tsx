import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ChevronDown,
  CircleDot,
  Gauge,
  Globe2,
  Pause,
  Play,
  Settings2,
  Settings as Gear,
  StepForward,
  Timer,
} from 'lucide-react'
import { Director, Feed } from './Rails'
import { Stage, IconButton, type View } from './Stage'
import { Editor, Modal, Settings, defaults } from './Dialogs'
import { LiveBridgeClient, type LiveEvent } from './api'
import {
  advance,
  cast,
  clock,
  initialWorld,
  scenarios,
  work,
  type Job,
  type Result,
  type Translate,
} from './world'

export default function App() {
  const [en, language] = useState(false),
    [scenario, choose] = useState(0),
    [w, world] = useState(() => initialWorld(0))
  const [selected, select] = useState(0),
    [view, setView] = useState<View>('map'),
    [rain, weather] = useState(false)
  const [playing, play] = useState(true),
    [speed, setSpeed] = useState(1),
    [turns, setTurns] = useState(1)
  const [modal, open] = useState<'settings' | 'edit' | 'live' | Result | null>(
      null,
    ),
    [config, save] = useState(defaults)
  const [live, isLive] = useState(false)
  const [liveError, setLiveError] = useState('')
  const [liveJobId, setLiveJobId] = useState<string | null>(null)
  const liveStop = useRef<(() => void) | null>(null)
  const liveClient = useMemo(() => new LiveBridgeClient(config.upstreamBaseUrl || undefined), [config.upstreamBaseUrl])
  const t: Translate = (zh, enText) => (en ? enText : zh)
  const title = t('SuperAI 幻境剧场', 'SuperAI TownRPG Studio')
  const close = useCallback(() => open(null), [])
  useEffect(() => {
    document.documentElement.lang = en ? 'en' : 'zh-CN'
    document.title = title
  }, [en, title])
  useEffect(() => {
    if (!playing || live || modal) return
    const timer = setInterval(() => world(advance), 3400 / speed)
    return () => clearInterval(timer)
  }, [playing, speed, live, modal])
  const busy = w.queue.length > 0
  useEffect(() => {
    if (!busy || live) return
    const timer = setInterval(() => world(work), 450 / speed)
    return () => clearInterval(timer)
  }, [busy, speed, live])
  function submit(job: Job) {
    if (live) {
      open('live')
      return
    }
    world((s) => ({ ...s, queue: [...s.queue, job] }))
  }
  function changeScenario(id: number) {
    choose(id)
    world(initialWorld(id))
    select(0)
    weather(false)
    setView('map')
  }
  const shared = {
    w,
    t,
    selected,
    select,
    turns,
    submit,
    rain,
    edit: () => open('edit'),
  }
  return (
    <div className="studio">
      <header>
        <h1>
          <svg className="brand" viewBox="0 0 36 36" aria-hidden="true">
            <path
              fill="currentColor"
              d="M4 2h4v4H4zm24 0h4v4h-4zM8 6h4v4H8zm16 0h4v4h-4zM7 10h22v4h4v5h3v10h-4v-6h-3v7h-5v-4H12v4H7v-7H4v6H0V19h3v-5h4zm5 20v4H6v-4zm12 0h6v4h-6z"
            />
            <path fill="#0a0b0e" d="M8 16h6v6H8zm14 0h6v6h-6z" />
          </svg>
          {title}
        </h1>
        <label className="scenario">
          <Globe2 />
          <select
            value={scenario}
            disabled={busy || live}
            aria-label={t('世界场景', 'Scenario')}
            onChange={(e) => changeScenario(Number(e.target.value))}
          >
            {scenarios.map((s, i) => (
              <option key={i} value={i}>
                {t(...s)}
              </option>
            ))}
          </select>
          <ChevronDown />
        </label>
        <div className="transport">
          <button
            className="primary"
            disabled={live}
            onClick={() => play(!playing)}
          >
            {playing && !live ? (
              <Pause fill="currentColor" />
            ) : (
              <Play fill="currentColor" />
            )}
            {playing && !live ? t('暂停', 'Pause') : t('开始', 'Play')}
          </button>
          <IconButton
            title={t('单步运行', 'Step world')}
            onClick={() => {
              if (!live) {
                play(false)
                world(advance)
              } else open('live')
            }}
          >
            <StepForward fill="currentColor" />
          </IconButton>
          <label className="speed">
            <select
              aria-label={t('模拟速度', 'Speed')}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
            >
              {[0.5, 1, 2, 4].map((n) => (
                <option key={n} value={n}>
                  {n}×
                </option>
              ))}
            </select>
            <ChevronDown />
          </label>
        </div>
        <div className="tools">
          <div className="modes">
            <button aria-pressed={!live} onClick={() => isLive(false)}>
              {t('演示', 'DEMO')}
            </button>
            <button
              aria-pressed={live}
              onClick={() => {
                isLive(true)
                open('live')
              }}
            >
              {t('实时', 'LIVE')}
            </button>
          </div>
          <button
            className="language"
            aria-label="中文 / EN"
            onClick={() => language(!en)}
          >
            <span className={en ? '' : 'current'}>中文</span> /{' '}
            <span className={en ? 'current' : ''}>EN</span>
          </button>
          <IconButton
            title={t('设置', 'Settings')}
            onClick={() => open('settings')}
          >
            <Gear />
          </IconButton>
        </div>
      </header>
      {live ? (
        <section className="offline panel">
          <Settings2 />
          <h2>{t('本地桥接服务未连接', 'Local bridge disconnected')}</h2>
          <p>
            {t(
              '实时模式需要本地桥接服务。演示世界已暂停。',
              'Live mode requires the local bridge. Your demo is paused.',
            )}
          </p>
          <button className="primary" onClick={() => isLive(false)}>
            {t('返回演示模式', 'Return to Demo')}
          </button>
        </section>
      ) : (
        <div className="workspace">
          <Director
            {...shared}
            setTurns={setTurns}
            weather={() => weather(!rain)}
            time={() => world((s) => ({ ...s, minute: s.minute + 720 }))}
            spawn={() => {
              world((s) => ({ ...s, agents: [...s.agents, cast[5]] }))
              select(5)
            }}
          />
          <Stage
            key={scenario}
            {...shared}
            view={view}
            setView={setView}
            playing={playing}
            scenario={scenario}
          />
          <Feed
            t={t}
            w={w}
            select={select}
            inspect={open}
            cancel={() =>
              world((s) => ({ ...s, progress: 0, queue: s.queue.slice(1) }))
            }
            playing={playing}
          />
        </div>
      )}
      <footer>
        <div>
          <CircleDot className={live ? 'muted' : 'text-lime'} />
          {live
            ? t('未连接', 'Disconnected')
            : playing
              ? t('世界运行中', 'Running')
              : t('世界已暂停', 'Paused')}
          <i />
          <Timer />
          {t('时刻', 'Tick')} <b>{String(w.tick).padStart(4, '0')}</b>
          <i />
          <Gauge />
          {speed}×
        </div>
        <div>
          <a
            href="https://github.com/a16z-infra/ai-town"
            rel="noreferrer"
            target="_blank"
          >
            {t('由 AI Town 驱动', 'Powered by AI Town')}
          </a>{' '}
          · {t('MIT 许可证', 'Licensed under the MIT License')} — {t('版权所有', 'Copyright')} (c)
          2023 a16z-infra.{' '}
          <span>
            {t('桌面界面与桥接层', 'Desktop Studio UI & Bridge Layer')} ©
            SuperAI Studio.
          </span>
        </div>
      </footer>
      {modal && (
        <Modal
          title={
            modal === 'settings'
              ? t('设置', 'Settings')
              : modal === 'edit'
                ? t('编辑角色', 'Edit character')
                : modal === 'live'
                  ? t('实时模式', 'Live mode')
                  : t(...modal.job.title)
          }
          close={close}
          t={t}
        >
          {modal === 'settings' ? (
            <Settings
              data={config}
              t={t}
              save={(v) => {
                save(v)
                close()
              }}
            />
          ) : modal === 'edit' ? (
            <Editor
              id={selected}
              t={t}
              npc={w.agents[selected]}
              save={(npc) => {
                world((s) => ({
                  ...s,
                  agents: s.agents.map((a, i) => (selected === i ? npc : a)),
                }))
                close()
              }}
            />
          ) : modal === 'live' ? (
            <>
              <p>
                {t(
                  '实时适配器将在桥接阶段接入。当前未向外部服务发送任何数据。',
                  'The Live adapter is reserved for the bridge phase. No data has been sent.',
                )}
              </p>
              <button className="primary save" onClick={() => open('settings')}>
                {t('设置', 'Settings')}
              </button>
            </>
          ) : (
            <>
              <p>
                {clock(modal.minute)} · {t('已完成', 'Complete')}
              </p>
              <p>{t(...modal.text)}</p>
              <button
                className="primary save"
                onClick={() => {
                  setView('story')
                  close()
                }}
              >
                {t('查看剧情', 'View story')}
              </button>
            </>
          )}
        </Modal>
      )}
    </div>
  )
}
