# v-clipboard

[![npm](https://img.shields.io/npm/v/v-clipboard)](https://www.npmjs.com/package/v-clipboard)
[![downloads](https://img.shields.io/npm/dy/v-clipboard)](https://www.npmjs.com/package/v-clipboard)
[![CI](https://github.com/euvl/v-clipboard/actions/workflows/ci.yml/badge.svg)](https://github.com/euvl/v-clipboard/actions/workflows/ci.yml)

A tiny Vue plugin for copying to the clipboard: a `v-clipboard` directive, a `$clipboard` method and a standalone `copy` function. Works with Vue 3 and Vue 2.7, has no dependencies. A [React hook](#react) is included as well.

### Supporters

<p >
  <a href="https://blitz.so/yev_vlasenko?utm_source=github" target="_blank" align="left">
      <img src="https://user-images.githubusercontent.com/1577802/208237314-b5921a5a-4b90-4689-8c0d-4948f98b6ba1.png" />
  </a>
  <a href="https://shareback.com?utm_source=github" align="right" target="_blank">
      <img src="https://user-images.githubusercontent.com/1577802/208237315-4039fb0e-dd59-42e6-829c-bd6fdae7a673.png" />
  </a>
</p>

Check them out.

### Install

```bash
npm install v-clipboard
```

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

### Usage

When an element with the `v-clipboard` directive is clicked, the directive's value is copied to the clipboard. Values that are not strings are copied as JSON.

Copying a **value**:

```vue
<button v-clipboard="value">Copy to clipboard</button>
```

```vue
<button v-clipboard="'some text'">Copy to clipboard</button>
```

Copying a **lazy** value (the function is called at the moment of the click):

```vue
<button v-clipboard="() => value">Copy to clipboard</button>
```

Copying **anything** from your methods:

```js
this.$clipboard(value)
```

Without the plugin (for example in `<script setup>`):

```js
import { copy } from 'v-clipboard'

const copied = await copy(value)
```

The same function is also available as `Clipboard.copy`:

```js
import { Clipboard } from 'v-clipboard'

const copied = await Clipboard.copy(value)
```

`copy`, `Clipboard.copy` and `$clipboard` return a promise that resolves to `true` if the value was copied and `false` if it was not.

### Events

```vue
<button
  v-clipboard="value"
  v-clipboard:success="onCopied"
  v-clipboard:error="onCopyFailed"
>
  Copy to clipboard
</button>
```

```js
{
  methods: {
    onCopied(value, event) {
      console.log('copied', value)
    },

    onCopyFailed(value, event) {
      console.log('failed to copy', value)
    }
  }
}
```

Both handlers receive the value and the click event.

### React

The package also ships a React hook (React 16.8 or newer), Vue is not needed for it:

```jsx
import { useClipboard } from 'v-clipboard/react'

function CopyButton({ value }) {
  const { copy, copied } = useClipboard()

  return (
    <button onClick={() => copy(value)}>{copied ? 'Copied' : 'Copy'}</button>
  )
}
```

- `copy(value)` works like the standalone `copy` function and resolves to `true` or `false`.
- `copied` becomes `true` after a successful copy and goes back to `false` after 2 seconds. Change the delay with `useClipboard({ timeout: 5000 })`, or pass `timeout: 0` to keep it `true` until the next copy.

### How it works

Copying is asynchronous. The library first tries `document.execCommand('copy')`, which works synchronously inside the click. If that fails, it falls back to the [Clipboard API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText) (`navigator.clipboard.writeText`), which requires a secure context (HTTPS or localhost).

### Demo

https://codesandbox.io/s/epic-waterfall-17yet5?file=/src/App.vue

### Development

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

### License

[MIT](LICENSE)
