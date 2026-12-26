import { useEffect, useRef, type ReactNode } from 'react'
import { Check, X } from 'lucide-react'
import { Face, IconButton } from './Stage'
import { literal, type Agent, type Translate } from './world'

export const defaults = {
  upstreamBaseUrl: '',
  llmBaseUrl: '',
  llmApiKey: '',
  llmModel: '',
  baiduTtsApiKey: '',
  baiduTtsSecretKey: '',
  bytedanceVideoApiKey: '',
  ocrApiKey: '',
}
export function Modal({
  title,
  close,
  t,
  children,
}: {
  title: string
  close: () => void
  t: Translate
  children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = dialog.current!
    const trigger = document.activeElement
    if (node.showModal) node.showModal()
    else node.setAttribute('open', '')
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('keydown', escape)
      node.close?.()
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus()
    }
  }, [close])
  return (
    <dialog
      ref={dialog}
      aria-label={title}
      aria-modal="true"
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
    >
      <article>
        <div className="heading">
          <h2>{title}</h2>
          <IconButton title={t('关闭', 'Close')} onClick={close}>
            <X />
          </IconButton>
        </div>
        {children}
      </article>
    </dialog>
  )
}
function Save({ t }: { t: Translate }) {
  return (
    <button className="primary save" type="submit">
      <Check />
      {t('保存', 'Save')}
    </button>
  )
}
export function Settings({
  t,
  data,
  save,
}: {
  t: Translate
  data: typeof defaults
  save: (v: typeof defaults) => void
}) {
  const optional = t('可选', 'Optional')
  const fields: [keyof typeof defaults, string, string][] = [
    [
      'upstreamBaseUrl',
      t('本地上游 URL', 'Local upstream URL'),
      t('本地服务或 Convex 部署地址', 'Local service or Convex deployment URL'),
    ],
    [
      'llmBaseUrl',
      t('OpenAI 兼容接口地址', 'OpenAI-compatible Base URL'),
      'https://example.com/v1',
    ],
    [
      'llmApiKey',
      t('模型 API 密钥', 'LLM API Key'),
      t('输入 API 密钥', 'Enter API key'),
    ],
    ['llmModel', t('模型名称', 'Model'), t('输入模型名称', 'Enter model name')],
    ['baiduTtsApiKey', t('百度语音 API 密钥', 'Baidu TTS API Key'), optional],
    [
      'baiduTtsSecretKey',
      t('百度语音安全密钥', 'Baidu TTS Secret Key'),
      optional,
    ],
    [
      'bytedanceVideoApiKey',
      t('字节视频 API 密钥', 'ByteDance Video API Key'),
      optional,
    ],
    ['ocrApiKey', t('文字识别 API 密钥', 'OCR API Key'), optional],
  ]
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        save(
          Object.fromEntries(new FormData(e.currentTarget)) as typeof defaults,
        )
      }}
      autoComplete="off"
    >
      <p>
        {t(
          '仅在当前页面会话中保留。演示模式无需配置。',
          'Kept in memory for this page only. Demo requires no credentials.',
        )}
      </p>
      <div className="fields">
        {fields.map(([id, label, hint]) => (
          <label key={id}>
            {label}
            <input
              name={id}
              defaultValue={data[id]}
              type={id.endsWith('Key') ? 'password' : 'text'}
              placeholder={hint}
            />
          </label>
        ))}
      </div>
      <Save t={t} />
    </form>
  )
}
export function Editor({
  t,
  id,
  npc,
  save,
}: {
  t: Translate
  id: number
  npc: Agent
  save: (v: Agent) => void
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        const form = new FormData(e.currentTarget)
        const update = (key: 'identity' | 'plan') => {
          const v = String(form.get(key)).trim()
          return v && v !== t(...npc[key]) ? literal(v) : npc[key]
        }
        save({ ...npc, identity: update('identity'), plan: update('plan') })
      }}
    >
      <h3 className="flex items-center gap-3">
        <Face id={id} />
        {t(...npc.name)} · {t(...npc.role)}
      </h3>
      <label>
        {t('角色设定', 'Persona')}
        <textarea
          name="identity"
          required
          defaultValue={t(...npc.identity)}
          maxLength={200}
        />
      </label>
      <label>
        {t('行动计划', 'Plan')}
        <input
          name="plan"
          required
          defaultValue={t(...npc.plan)}
          maxLength={60}
        />
      </label>
      <Save t={t} />
    </form>
  )
}
