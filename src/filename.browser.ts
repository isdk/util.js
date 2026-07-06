import { ErrorCode, throwError } from '@isdk/common-error'

/**
 * Regular expression pattern for reserved characters in a filename.
 */
// eslint-disable-next-line no-control-regex
export const FilenameReservedRegex = /[<>:"/\\|?*\u0000-\u001F]/

/**
 * Regular expression pattern for reserved names on Windows systems.
 */
export const WindowsReservedNameRegex = /^(con|prn|aux|nul|com\d|lpt\d)$/i

// Doesn't make sense to have longer filenames
/**
 * Maximum allowed length for a filename.
 */
const MAX_FILENAME_LENGTH = 100

/**
 * Regular expression pattern for relative paths in a filename.
 */
const ReRelativePathRegex = /^\.+(\\|\/)|^\.+$/

/**
 * Regular expression pattern for filenames ending with multiple periods.
 */
const ReTrailingPeriodsRegex = /\.+$/

/**
 * Regular expression pattern for control characters in a filename.
 * LEFT-TO-RIGHT MARK: U+200E-U+200F; Bidirectional overrides: U+202A–U+202E; LEFT-TO-RIGHT ISOLATE: U+2066–U+2069
 */
const ReControlCharsRegex =
  /[\u0000-\u001F\u0080-\u009F\u200E\u200F\u202A-\u202E\u2066-\u2069]/ // eslint-disable-line no-control-regex

/**
 * Browser-compatible replacement for `path.sep`.
 * Detects Windows-style paths by checking for backslash.
 */
function getPathSep(filepath: string): string {
  return filepath.includes('\\') ? '\\' : '/'
}

/**
 * Browser-compatible replacement for `path.dirname`.
 */
function pathDirname(p: string): string {
  // Detect the path separator used in the input
  const sep = p.includes('\\') ? '\\' : '/'
  // Remove trailing separators
  const re = new RegExp('[' + sep + ']+$')
  const stripped = p.replace(re, '')
  if (!stripped) return sep === '/' ? '/' : '.'
  // Unix root
  if (stripped === '/') return '/'
  // Windows root like C: or C:\
  if (/^[a-zA-Z]:$/.test(stripped)) return stripped
  if (/^[a-zA-Z]:[/\\]$/.test(stripped)) return stripped
  // Find last separator (check both / and \ for cross-platform)
  const i = Math.max(stripped.lastIndexOf('/'), stripped.lastIndexOf('\\'))
  if (i === -1) return '.'
  return stripped.slice(0, i) || sep
}

/**
 * Returns a new regular expression instance for reserved filename characters with the 'g' flag.
 * @returns A compiled regular expression for reserved filename characters.
 */
export function filenameReservedRegex() {
  return new RegExp(FilenameReservedRegex.source, 'g')
}

/**
 * Returns a new regular expression instance for control characters in a filename with the 'g' flag.
 * @returns A compiled regular expression for control characters in a filename.
 */
export function reControlCharsRegex() {
  return new RegExp(ReControlCharsRegex.source, 'g')
}

/**
 * Validates if a given string is a valid filename.
 * @param filename - The filename to be validated.
 * @returns True if the filename is valid, false otherwise.
 * @throws {TypeError} If the input is not a string.
 * @example
 * isValidFilename('myFile.txt'); // Returns true
 * isValidFilename('my<file.txt'); // Returns false
 */
export function isValidFilename(filename: string) {
  return (
    filename &&
    !(
      FilenameReservedRegex.test(filename) ||
      reControlCharsRegex().test(filename) ||
      ReRelativePathRegex.test(filename) ||
      ReTrailingPeriodsRegex.test(filename)
    )
  )
}

/**
 * Validates whether the given filepath is valid.
 * @param filepath - The filepath to be checked.
 * @returns A boolean indicating whether the filepath is valid.
 */
export function isValidFilepath(filepath: string) {
  const sep = getPathSep(filepath)
  const parts = filepath.split(sep)
  // Detect root directory
  if (
    filepath[0] === '/' ||
    (parts[0] && pathDirname(parts[0]) === parts[0])
  ) {
    parts.shift()
  }
  return parts.every(isValidFilename)
}

export interface SanitizeFilenameOptions {
  replacement?: string
  maxLength?: number
}

/**
 * Sanitizes a given filename by replacing invalid characters with a specified replacement character.
 * @param filename - The filename to sanitize.
 * @param options - Optional configuration options.
 * @returns The sanitized filename.
 */
export function sanitizeFilename(
  filename: string,
  options: SanitizeFilenameOptions = {}
) {
  const replacement = options.replacement || '!'

  if (
    FilenameReservedRegex.test(replacement) ||
    ReControlCharsRegex.test(replacement)
  ) {
    throwError(
      'Replacement string cannot contain reserved filename characters',
      'sanitizeFilename',
      ErrorCode.InvalidArgument
    )
  }

  if (replacement.length > 0) {
    const ReRepeatedReservedCharactersRegex = /([<>:"\/\\|?*\u0000-\u001F]){2,}/ // eslint-disable-line no-control-regex
    filename = filename.replace(ReRepeatedReservedCharactersRegex, '$1')
  }
  filename = filename.normalize('NFD')
  filename = filename.replace(ReRelativePathRegex, replacement)
  filename = filename.replace(filenameReservedRegex(), replacement)
  filename = filename.replace(reControlCharsRegex(), replacement)
  filename = filename.replace(ReTrailingPeriodsRegex, '')

  if (replacement.length > 0) {
    const startedWithDot = filename[0] === '.'

    // We removed the whole filename
    if (!startedWithDot && filename[0] === '.') {
      filename = replacement + filename
    }

    // We removed the whole extension
    if (filename[filename.length - 1] === '.') {
      filename += replacement
    }
  }

  filename = WindowsReservedNameRegex.test(filename)
    ? filename + replacement
    : filename
  const allowedLength =
    typeof options.maxLength === 'number'
      ? options.maxLength
      : MAX_FILENAME_LENGTH
  if (filename.length > allowedLength) {
    const extensionIndex = filename.lastIndexOf('.')
    if (extensionIndex === -1) {
      filename = filename.slice(0, allowedLength)
    } else {
      const str = filename.slice(0, extensionIndex)
      const extension = filename.slice(extensionIndex)
      filename =
        str.slice(0, Math.max(1, allowedLength - extension.length)) + extension
    }
  }
  return filename
}

/**
 * Sanitizes each part of a file path and reassembles it.
 * @param filepath - The file path to sanitize.
 * @param options - Optional settings for sanitization.
 * @returns The sanitized file path as a string.
 */
export function sanitizeFilepath(
  filepath: string,
  options: SanitizeFilenameOptions = {}
) {
  const sep = getPathSep(filepath)
  const parts = filepath.split(sep)
  let root: string | undefined
  // Detect root directory
  if (
    filepath[0] === '/' ||
    (parts[0] && pathDirname(parts[0]) === parts[0])
  ) {
    root = parts.shift()
  }

  const result = parts.map((p) => sanitizeFilename(p, options))

  if (root !== undefined) {
    result.unshift(root)
  }

  return result.join(sep)
}

/**
 * Calculates the level of an extension name.
 * @param extName - The extension name to analyze.
 * @returns The level of the extension name.
 */
export function extNameLevel(extName: string) {
  return extName.split('.').length - 1
}
