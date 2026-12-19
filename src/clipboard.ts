import { toClipboardString } from './convert'
import { createTextarea } from './textarea'

export const Clipboard = {
  /**
   * Queries the Permissions API for clipboard write access.
   */
  async requestClipboardPermission() {
    return navigator.permissions.query({
      name: 'clipboard-write' as PermissionName
    })
  },
  /**
   * Writes to clipboard using the async Clipboard API.
   */
  async writeClipboard(value: string) {
    if (!navigator.clipboard?.writeText) {
      return false
    }

    try {
      const permission = await Clipboard.requestClipboardPermission()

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
  },
  /**
   * Writes to clipboard using old-school execCommand('copy').
   */
  writeClipboardExecCommand(value: string) {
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
  },
  /**
   * Makes an attempt to copy data to the clipboard.
   * Resolves to `true` if the value was copied, `false` otherwise.
   */
  async copy(input: unknown): Promise<boolean> {
    const data = typeof input === 'function' ? input() : input
    const value = toClipboardString(data)

    if (Clipboard.writeClipboardExecCommand(value)) {
      return true
    }

    return Clipboard.writeClipboard(value)
  }
}
