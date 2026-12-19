import type { Directive, DirectiveBinding, Plugin } from 'vue'
import { Clipboard } from './clipboard'

type Callback = (value: unknown, event: MouseEvent) => void

type Binding = Pick<DirectiveBinding, 'value'> & { arg?: string }

type State = {
  value?: unknown
  success?: Callback
  error?: Callback
  onClick?: (event: MouseEvent) => void
}

const states = new WeakMap<HTMLElement, State>()

const update = (el: HTMLElement, { arg, value }: Binding) => {
  const state = states.get(el) ?? {}

  states.set(el, state)

  if (arg === 'success' || arg === 'error') {
    state[arg] = typeof value === 'function' ? value : undefined
    return
  }

  state.value = value

  if (!state.onClick) {
    state.onClick = async (event) => {
      const { value } = state
      const data = typeof value === 'function' ? value() : value
      const copied = await Clipboard.copy(data)

      state[copied ? 'success' : 'error']?.(data, event)
    }

    el.addEventListener('click', state.onClick)
  }
}

const remove = (el: HTMLElement, { arg }: Binding) => {
  const state = states.get(el)

  if (!state) {
    return
  }

  if (arg === 'success' || arg === 'error') {
    state[arg] = undefined
    return
  }

  if (state.onClick) {
    el.removeEventListener('click', state.onClick)
  }

  states.delete(el)
}

const directive: Directive<HTMLElement> & Record<string, unknown> = {
  beforeMount: update,
  updated: update,
  unmounted: remove,
  /**
   * Vue 2 compatibility
   */
  bind: update,
  update: update,
  unbind: remove
}

export const ClipboardPlugin: Plugin = {
  install(app: any) {
    const context = app.config?.globalProperties ?? app.prototype

    context.$clipboard = Clipboard.copy

    app.directive('clipboard', directive)
  }
}

declare module 'vue' {
  interface ComponentCustomProperties {
    $clipboard: typeof Clipboard.copy
  }
}
