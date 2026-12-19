import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { useClipboard } from '../src/react'

type Hook = ReturnType<typeof useClipboard>

let copied: string[]

beforeEach(() => {
  copied = []
  vi.useFakeTimers()
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)

  document.execCommand = vi.fn(() => {
    copied.push(document.querySelector('textarea')!.value)
    return true
  })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

const render = (options?: Parameters<typeof useClipboard>[0]) => {
  const hook = {} as { current: Hook }
  const root = createRoot(
    document.body.appendChild(document.createElement('div'))
  )

  const Component = () => {
    hook.current = useClipboard(options)
    return null
  }

  act(() => root.render(createElement(Component)))

  return { hook, unmount: () => act(() => root.unmount()) }
}

test('useClipboard() copies and resets "copied" after the timeout', async () => {
  const { hook, unmount } = render({ timeout: 500 })

  expect(hook.current.copied).toBe(false)

  let result: boolean | undefined

  await act(async () => {
    result = await hook.current.copy({ a: 1 })
  })

  expect(result).toBe(true)
  expect(copied).toEqual(['{"a":1}'])
  expect(hook.current.copied).toBe(true)

  act(() => vi.advanceTimersByTime(499))
  expect(hook.current.copied).toBe(true)

  act(() => vi.advanceTimersByTime(1))
  expect(hook.current.copied).toBe(false)

  unmount()
})

test('useClipboard() reports a failed copy', async () => {
  document.execCommand = vi.fn(() => false)
  vi.stubGlobal('navigator', { userAgent: '' })

  const { hook, unmount } = render()

  let result: boolean | undefined

  await act(async () => {
    result = await hook.current.copy('text')
  })

  expect(result).toBe(false)
  expect(hook.current.copied).toBe(false)

  unmount()
})
