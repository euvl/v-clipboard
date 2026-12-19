import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import {
  createApp,
  h,
  nextTick,
  ref,
  withDirectives,
  resolveDirective
} from 'vue'
import Vue2 from 'vue2'
import ClipboardPlugin, { Clipboard, copy } from '../src'

const flush = () => new Promise((resolve) => setTimeout(resolve))

let copied: string[]
let execCommandResult: boolean

beforeEach(() => {
  copied = []
  execCommandResult = true

  document.execCommand = vi.fn(() => {
    const textarea = document.querySelector('textarea')
    if (execCommandResult && textarea) copied.push(textarea.value)
    return execCommandResult
  })
})

afterEach(() => {
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
})

test('copy() stringifies values and reports success', async () => {
  expect(await Clipboard.copy('text')).toBe(true)
  expect(await Clipboard.copy({ a: 1 })).toBe(true)
  expect(await copy(() => 'lazy')).toBe(true)
  expect(copy).toBe(Clipboard.copy)
  expect(copied).toEqual(['text', '{"a":1}', 'lazy'])
  expect(document.querySelector('textarea')).toBeNull()
})

test('copy() falls back to the async Clipboard API', async () => {
  execCommandResult = false

  const writeText = vi.fn(async () => {})

  vi.stubGlobal('navigator', {
    userAgent: '',
    clipboard: { writeText },
    // Firefox / Safari: unknown permission name
    permissions: { query: () => Promise.reject(new TypeError()) }
  })

  expect(await Clipboard.copy('text')).toBe(true)
  expect(writeText).toHaveBeenCalledWith('text')

  writeText.mockRejectedValueOnce(new Error('denied'))
  expect(await Clipboard.copy('text')).toBe(false)
})

const mount = (render: () => any) => {
  const root = document.body.appendChild(document.createElement('div'))
  const app = createApp({ render })

  app.use(ClipboardPlugin)
  app.mount(root)

  return { app, button: root.querySelector('button')! }
}

test('directive copies static, updated and dynamic values', async () => {
  const value = ref<unknown>('one')

  const { app, button } = mount(() =>
    withDirectives(h('button'), [[resolveDirective('clipboard')!, value.value]])
  )

  button.click()
  await flush()

  value.value = 'two'
  await nextTick()
  button.click()
  await flush()

  value.value = () => 'three'
  await nextTick()
  button.click()
  await flush()

  expect(copied).toEqual(['one', 'two', 'three'])

  app.unmount()
  button.click()
  await flush()

  expect(copied).toHaveLength(3)
})

test('directive calls success and error handlers', async () => {
  const success = vi.fn()
  const error = vi.fn()

  const { app, button } = mount(() => {
    const clipboard = resolveDirective('clipboard')!

    return withDirectives(h('button'), [
      [clipboard, 'value'],
      [clipboard, success, 'success'],
      [clipboard, error, 'error']
    ])
  })

  button.click()
  await flush()

  expect(success).toHaveBeenCalledWith('value', expect.any(MouseEvent))
  expect(error).not.toHaveBeenCalled()

  execCommandResult = false
  vi.stubGlobal('navigator', { userAgent: '' })
  button.click()
  await flush()

  expect(success).toHaveBeenCalledTimes(1)
  expect(error).toHaveBeenCalledWith('value', expect.any(MouseEvent))

  expect(app.config.globalProperties.$clipboard).toBe(Clipboard.copy)
})

test('works with Vue 2', async () => {
  const Vue = Vue2 as any
  const success = vi.fn()

  Vue.config.productionTip = false
  Vue.config.devtools = false
  Vue.use(ClipboardPlugin)

  const vm = new Vue({
    data: { value: 'one' },
    render(this: any, h: any) {
      return h('button', {
        directives: [
          { name: 'clipboard', rawName: 'v-clipboard', value: this.value },
          {
            name: 'clipboard',
            rawName: 'v-clipboard:success',
            arg: 'success',
            value: success
          }
        ]
      })
    }
  }).$mount()

  vm.$el.click()
  await flush()

  vm.value = 'two'
  await vm.$nextTick()
  vm.$el.click()
  await flush()

  expect(copied).toEqual(['one', 'two'])
  expect(success).toHaveBeenCalledTimes(2)
  expect(vm.$clipboard).toBe(Clipboard.copy)

  vm.$destroy()
  vm.$el.click()
  await flush()

  expect(copied).toHaveLength(2)
})
