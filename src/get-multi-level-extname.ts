/**
 * Retrieves the file extension from a filename.
 * Browser-compatible replacement for `path.extname`.
 * @param name - The filename
 * @returns The extension including the dot, or empty string if none
 */
export function extname(name: string): string {
  // Find the last path separator to only consider the filename portion
  const lastSep = Math.max(name.lastIndexOf('/'), name.lastIndexOf('\\'))
  const startPart = lastSep + 1
  const i = name.lastIndexOf('.')
  // Dot must be after the last path separator and not at the start of basename
  if (i <= lastSep || i === startPart) return ''

  // Nothing after the last dot (trailing dot case)
  if (i + 1 >= name.length) {
    // Only basename '..' (exactly two dots, one before the last dot) returns '';
    // everything else returns '.' (e.g. 'file.', '...', 'a..').
    if (startPart + 1 === i && name[startPart] === '.') return ''
    return '.'
  }

  // Has content after the last dot, e.g. '..filename' → '.filename'
  return name.slice(i)
}

/**
 * Strips the extension from a filename.
 * Browser-compatible replacement for `path.basename(name, ext)`.
 *
 * NOTE: This function does NOT verify that the given `ext` actually matches
 * the suffix of `name`. It is designed for internal use within
 * `getMultiLevelExtname` where `ext` is always the exact result of
 * `extname()`. External callers should ensure `ext` matches the suffix.
 *
 * @param name - The filename
 * @param ext - The extension to strip
 * @returns The filename without the extension
 */
export function basename(name: string, ext: string): string {
  return name.slice(0, name.length - ext.length)
}

/**
 * Retrieves multi-level file extension
 * @param filename The file name
 * @param level The level, default is 1, indicating the number of extension levels to retrieve
 * @returns Returns a concatenated string of multiple extensions, or an empty string if no extension is found
 */
export function getMultiLevelExtname(filename: string, level: number = 1) {
  let result = '' // Initialize the result string for storing extensions
  while (level--) {
    // Decrement level and loop until the specified level is reached
    const ext = extname(filename) // Get the current file's extension
    if (ext) {
      result = ext + result // Prepend the current extension to the result string
      filename = basename(filename, ext) // Update filename by removing the obtained extension
    } else {
      break // If no extension exists, exit the loop
    }
  }
  return result // Return the concatenated extension string
}
