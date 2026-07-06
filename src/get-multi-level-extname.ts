/**
 * Retrieves the file extension from a filename.
 * Browser-compatible replacement for `path.extname`.
 * @param name - The filename
 * @returns The extension including the dot, or empty string if none
 */
function extname(name: string): string {
  const i = name.lastIndexOf('.')
  return i > 0 ? name.slice(i) : ''
}

/**
 * Strips the extension from a filename.
 * Browser-compatible replacement for `path.basename(name, ext)`.
 * @param name - The filename
 * @param ext - The extension to strip
 * @returns The filename without the extension
 */
function basename(name: string, ext: string): string {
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
