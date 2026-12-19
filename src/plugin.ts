import type { DirectiveBinding, ObjectDirective, Plugin } from 'vue'
import { Clipboard } from './clipboard'

type Callback = (value: unknown, event: MouseEvent) => void

type Binding = Pick<DirectiveBinding, 'value'> & { arg?: string }

type Hook = (el: HTMLElement, binding: Binding) => void

/**
 * Directive hooks under both their Vue 3 and Vue 2 names,
 * so that the same object can be registered in either version.
 */
type CompatDirective = ObjectDirective<HTMLElement> & {
  bind: Hook
  update: Hook
  unbind: Hook
}

/**
 * The part of the app (Vue 3) or of the Vue constructor (Vue 2)
 * that the plugin uses.
 */
type CompatApp = {
  directive(name: string, directive: CompatDirective): unknown
  // Vue 3
  config?: { globalProperties?: Record<string, unknown> }
  // Vue 2
  prototype?: Record<string, unknown>
}

/**
 * Everything the `v-clipboard`, `v-clipboard:success` and
 * `v-clipboard:error` directives of one element have registered.
 */
type State = {
  value?: unknown
  success?: Callback
  error?: Callback
  onClick?: (event: MouseEvent) => void
}

const states = new WeakMap<HTMLElement, State>()

const isCallbackArg = (arg?: string): arg is 'success' | 'error' =>
  arg === 'success' || arg === 'error'

const saveBinding: Hook = (el, { arg, value }) => {
  const state = states.get(el) ?? {}

  states.set(el, state)

  if (isCallbackArg(arg)) {
    state[arg] = typeof value === 'function' ? value : undefined
    return
  }

  state.value = value

  if (state.onClick) {
    return
  }

  state.onClick = async (event) => {
    const { value } = state
    const data = typeof value === 'function' ? value() : value
    const copied = await Clipboard.copy(data)

    if (copied) {
      state.success?.(data, event)
    } else {
      state.error?.(data, event)
    }
  }

  el.addEventListener('click', state.onClick)
}

const removeBinding: Hook = (el, { arg }) => {
  const state = states.get(el)

  if (!state) {
    return
  }

  if (isCallbackArg(arg)) {
    state[arg] = undefined
    return
  }

  if (state.onClick) {
    el.removeEventListener('click', state.onClick)
  }

  states.delete(el)
}

const directive: CompatDirective = {
  // Vue 3
  beforeMount: saveBinding,
  updated: saveBinding,
  unmounted: removeBinding,
  // Vue 2
  bind: saveBinding,
  update: saveBinding,
  unbind: removeBinding
}

export const ClipboardPlugin: Plugin = {
  install(app: CompatApp) {
    const context = app.config?.globalProperties ?? app.prototype

    if (context) {
      context.$clipboard = Clipboard.copy
    }

    app.directive('clipboard', directive)
  }
}

declare module 'vue' {
  interface ComponentCustomProperties {
    $clipboard: typeof Clipboard.copy
  }
}
