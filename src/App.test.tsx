import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})
const click = (name: string, role = 'button') =>
  fireEvent.click(screen.getByRole(role, { name }))

describe('TownRPG Studio', () => {
  it('switches the full workbench between 中文 / EN', () => {
    render(<App />)
    click('中文 / EN')
    expect(screen.getByText('SuperAI TownRPG Studio')).toBeTruthy()
    expect(screen.getByText('Meteor strike')).toBeTruthy()
    expect(screen.getByText('Task queue')).toBeTruthy()
    click('中文 / EN')
    expect(screen.getByText('神秘流星坠落')).toBeTruthy()
  })
  it('switches map, story and cast while retaining the selected character', () => {
    render(<App />)
    click('选择 凯文')
    click('互动剧情', 'tab')
    expect(screen.getByText('检查喷泉')).toBeTruthy()
    click('角色档案', 'tab')
    expect(screen.getByText('沉稳寡言，能分辨每一种金属。')).toBeTruthy()
    click('小镇地图', 'tab')
    expect(screen.getByAltText('像素小镇全景')).toBeTruthy()
    expect(screen.getByPlaceholderText('对凯文说点什么…')).toBeTruthy()
  })
  it('runs an offline event through progress, result, memory and a story choice', () => {
    vi.useFakeTimers()
    render(<App />)
    click('暂停')
    click('神秘流星坠落')
    act(() => vi.advanceTimersByTime(900))
    expect(screen.getByRole('progressbar').getAttribute('value')).toBe('50')
    act(() => vi.advanceTimersByTime(900))
    expect(
      screen.getByText('一道紫光划过天际，河边的陨石正发出微弱的脉动。'),
    ).toBeTruthy()
    click('角色记忆')
    expect(screen.getByText(/记住了「神秘流星坠落」/)).toBeTruthy()
    click('互动剧情', 'tab')
    fireEvent.click(screen.getByText('前往河岸调查'))
    act(() => vi.advanceTimersByTime(1800))
    expect(screen.getByText('你在碎石间发现了一枚温热的星尘。')).toBeTruthy()
  })
  it('wraps keyboard navigation and names the active panel after translation', () => {
    render(<App />)
    fireEvent.keyDown(screen.getByRole('tab', { selected: true }), { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: '角色档案' }))
    click('中文 / EN')
    expect(screen.getByRole('tabpanel', { name: 'Cast' })).toBeTruthy()
  })
  it('discards unsaved edits on Escape and rejects whitespace-only actions', () => {
    render(<App />)
    click('编辑角色')
    fireEvent.change(screen.getByLabelText('行动计划'), { target: { value: '未保存的计划' } })
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.getByText('调查广场上的异响')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('玩家输入'), { target: { value: '   ' } })
    click('发送')
    expect(screen.queryByRole('status')).toBeNull()
  })
  it('opens, saves and dismisses settings with all eight fields empty', () => {
    render(<App />)
    click('设置')
    const inputs = screen.getByRole('dialog').querySelectorAll('input')
    expect(inputs.length).toBe(8)
    inputs.forEach((input) => expect(input.value).toBe(''))
    click('保存')
    expect(screen.queryByRole('dialog')).toBeNull()
    click('设置')
    screen
      .getByRole('dialog')
      .querySelectorAll('input')
      .forEach((input) => expect(input.value).toBe(''))
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
