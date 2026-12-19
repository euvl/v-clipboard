/**
 * Converts any value to the string that will be copied:
 * strings are kept as they are, everything else becomes JSON.
 */
export const toClipboardString = (value: unknown): string => {
  if (value == null) {
    console.warn('Clipboard input is empty')
    return ''
  }

  if (typeof value === 'string') {
    return value
  }

  try {
    return JSON.stringify(value) ?? ''
  } catch (error) {
    console.warn('Failed to copy value to clipboard. Unknown type.', error)
    return ''
  }
}
