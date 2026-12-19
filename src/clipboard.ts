import { toClipboardString } from './convert'
import { createTextarea } from './textarea'

/**
 * Queries the Permissions API for clipboard write access.
 */
const requestClipboardPermission = async () => {
  return navigator.permissions.query({
    name: 'clipboard-write' as PermissionName
  })
}

/**
 * Writes to clipboard using the async Clipboard API.
 */
const writeClipboard = async (value: string) => {
  if (!navigator.clipboard?.writeText) {
    return false
  }

  try {
    const permission = await requestClipboardPermission()

    if (permission.state === 'denied') {
      return false
    }
  } catch {
    // Firefox and Safari do not know the "clipboard-write" permission,
    // writing is still allowed there after a user gesture.
  }

  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    return false
  }
}

/**
 * Writes to clipboard using old-school execCommand('copy').
 */
const writeClipboardExecCommand = (value: string) => {
  const textarea = createTextarea(value)

  document.body.appendChild(textarea)

  try {
    if (navigator.userAgent.match(/ipad|ipod|iphone/i)) {
      textarea.contentEditable = 'true'
      textarea.readOnly = true

      const range = document.createRange()

      range.selectNodeContents(textarea)

      const selection = window.getSelection()

      if (selection) {
        selection.removeAllRanges()
        selection.addRange(range)
        textarea.setSelectionRange(0, 999999)
      }
    } else {
      textarea.select()
    }

    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    document.body.removeChild(textarea)
  }
}

/**
 * Makes an attempt to copy data to the clipboard.
 * Resolves to `true` if the value was copied, `false` otherwise.
 *
 * A function is called and its result is copied,
 * values that are not strings are copied as JSON.
 */
export const copy = async (input: unknown): Promise<boolean> => {
  const data = typeof input === 'function' ? input() : input
  const value = toClipboardString(data)

  if (writeClipboardExecCommand(value)) {
    return true
  }

  return writeClipboard(value)
}

/**
 * The same functions grouped in one object: `Clipboard.copy(value)`.
 */
export const Clipboard = {
  requestClipboardPermission,
  writeClipboard,
  writeClipboardExecCommand,
  copy
}
