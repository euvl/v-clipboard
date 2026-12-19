# v-clipboard

[![npm](https://img.shields.io/npm/v/v-clipboard)](https://www.npmjs.com/package/v-clipboard)
[![downloads](https://img.shields.io/npm/dy/v-clipboard)](https://www.npmjs.com/package/v-clipboard)
[![CI](https://github.com/euvl/v-clipboard/actions/workflows/ci.yml/badge.svg)](https://github.com/euvl/v-clipboard/actions/workflows/ci.yml)

Copy to clipboard for Vue and React. Tiny, typed, no dependencies.

- **Vue**: a `v-clipboard` directive and a `$clipboard` method (Vue 3 and Vue 2.7)
- **React**: a `useClipboard()` hook (React 16.8 or newer)
- **Anywhere**: a plain `copy()` function

## Install

```bash
npm install v-clipboard
```

## Vue

Register the plugin once.

Vue 3:

```js
import { createApp } from 'vue'
import Clipboard from 'v-clipboard'

createApp(App).use(Clipboard).mount('#app')
```

Vue 2:

```js
import Vue from 'vue'
import Clipboard from 'v-clipboard'

Vue.use(Clipboard)
```

### Directive

When an element with the `v-clipboard` directive is clicked, the directive's value is copied to the clipboard.

```vue
<button v-clipboard="value">Copy</button>

<button v-clipboard="'some text'">Copy</button>
```

Pass a function to compute the value at the moment of the click:

```vue
<button v-clipboard="() => value">Copy</button>
```

### Events

```vue
<button
  v-clipboard="value"
  v-clipboard:success="onCopied"
  v-clipboard:error="onCopyFailed"
>
  Copy
</button>
```

```js
function onCopied(value, event) {
  console.log('copied', value)
}

function onCopyFailed(value, event) {
  console.log('failed to copy', value)
}
```

Both handlers receive the value and the click event.

### `$clipboard`

In the Options API the same copy function is available on the component:

```js
const copied = await this.$clipboard(value)
```

With `<script setup>`, import [`copy`](#copy) instead.

## React

```jsx
import { useClipboard } from 'v-clipboard/react'

function CopyButton({ value }) {
  const { copy, copied } = useClipboard()

  return (
    <button onClick={() => copy(value)}>{copied ? 'Copied' : 'Copy'}</button>
  )
}
```

- `copy(value)` copies the value and resolves to `true` or `false`.
- `copied` becomes `true` after a successful copy and goes back to `false` after 2 seconds.

Change the delay with `useClipboard({ timeout: 5000 })`, or pass `timeout: 0` to keep `copied` set until the next copy. Vue does not have to be installed to use the hook.

## `copy()`

The function behind the directive and the hook can be used on its own, with any framework or none:

```js
import { copy } from 'v-clipboard'

const copied = await copy(value)
```

It returns a promise that resolves to `true` if the value was copied and `false` if it was not. It is also exported as `Clipboard.copy`.

## What can be copied

| Value           | What ends up in the clipboard |
| --------------- | ----------------------------- |
| string          | the string                    |
| function        | its return value              |
| anything else   | `JSON.stringify(value)`       |
| `null` or unset | an empty string               |

## How it works

The library first tries `document.execCommand('copy')`, which works synchronously inside the click. If that fails, it falls back to the [Clipboard API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText) (`navigator.clipboard.writeText`), which requires a secure context (HTTPS or localhost).

Browsers only allow copying in response to a user action, so call `copy` from a click or key handler.

## Demo

https://codesandbox.io/s/epic-waterfall-17yet5?file=/src/App.vue

## Development

```bash
pnpm install
pnpm test    # run tests
pnpm check   # formatting, types, tests and build
```

### Releasing

Releases are published by GitHub Actions when a version tag is pushed:

```bash
pnpm version minor   # or patch / major / prerelease --preid next
git push --follow-tags
```

The [release workflow](.github/workflows/release.yml) runs the checks, publishes the package to npm (prereleases go to the `next` dist-tag) and creates a GitHub release with generated notes.

## License

[MIT](LICENSE)
