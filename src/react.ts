import { useCallback, useEffect, useRef, useState } from 'react'
import { copy as copyToClipboard } from './clipboard'

export type UseClipboardOptions = {
  /**
   * How long `copied` stays `true` after a successful copy, in milliseconds.
   * Pass `0` to keep it `true` until the next copy. Default is 2000.
   */
  timeout?: number
}

/**
 * React hook for copying to the clipboard.
 *
 * `copy(value)` resolves to `true` if the value was copied,
 * `copied` is `true` for a short time after a successful copy.
 */
export const useClipboard = ({ timeout = 2000 }: UseClipboardOptions = {}) => {
  const [copied, setCopied] = useState(false)
  const resetTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )

  useEffect(() => {
    return () => clearTimeout(resetTimer.current)
  }, [])

  const copy = useCallback(
    async (value: unknown) => {
      const success = await copyToClipboard(value)

      clearTimeout(resetTimer.current)
      setCopied(success)

      if (success && timeout > 0) {
        resetTimer.current = setTimeout(() => setCopied(false), timeout)
      }

      return success
    },
    [timeout]
  )

  return { copy, copied }
}
