import { describe, expect, it } from 'vitest'
import path from 'path'

import { extname, basename, getMultiLevelExtname } from './get-multi-level-extname'

// ============================================================
// extname — Browser-compatible replacement for path.extname
// ============================================================
describe('extname', () => {
  // Basic cases
  it('should return extension for simple filename', () => {
    expect(extname('file.txt')).toBe('.txt')
  })

  it('should return extension for multi-dot filename', () => {
    expect(extname('file.name.txt')).toBe('.txt')
  })

  it('should return extension for archive with multiple levels', () => {
    expect(extname('archive.tar.gz')).toBe('.gz')
  })

  it('should return empty string when no extension exists', () => {
    expect(extname('noext')).toBe('')
  })

  it('should return empty string for empty string', () => {
    expect(extname('')).toBe('')
  })

  // Hidden files (starting with dot)
  it('should return empty string for hidden file with leading dot only', () => {
    expect(extname('.gitignore')).toBe('')
  })

  it('should return extension for hidden file that also has extension', () => {
    expect(extname('.hidden.txt')).toBe('.txt')
  })

  // Trailing dot cases
  it('should return trailing dot as extension (matching path.extname)', () => {
    expect(extname('file.')).toBe('.')
  })

  // Dot-only cases
  it('should return empty string for single dot', () => {
    expect(extname('.')).toBe('')
  })

  it('should return empty string for double dot', () => {
    expect(extname('..')).toBe('')
  })

  it('should return trailing dot for triple dot (matching path.extname)', () => {
    expect(extname('...')).toBe('.')
  })

  // Relative path cases
  it('should return extension for filename with single-level relative path', () => {
    expect(extname('./file.txt')).toBe('.txt')
  })

  it('should return extension for filename with multi-level relative path', () => {
    expect(extname('../../file.js')).toBe('.js')
  })

  it('should return empty string for relative path without extension', () => {
    expect(extname('../../file')).toBe('')
  })

  // Leading-dots basename (e.g. ..filename)
  it('should return extension when basename starts with multiple dots', () => {
    expect(extname('..filename')).toBe('.filename')
  })

  it('should treat single-dot-leading basename as hidden file (no ext)', () => {
    expect(extname('.gitignore')).toBe('')
  })

  it('should return extension for deeply nested relative path', () => {
    expect(extname('../../../deep/nested/file.ts')).toBe('.ts')
  })

  it('should return empty string when dots appear only in directory components', () => {
    expect(extname('../../archive')).toBe('')
  })

  it('should handle mixed dots in path and filename', () => {
    expect(extname('../../dir.name/file.txt')).toBe('.txt')
  })

  it('should handle dots in directory name and no extension', () => {
    expect(extname('../../dir.name/file')).toBe('')
  })

  // Absolute path cases
  it('should return extension for absolute Unix path', () => {
    expect(extname('/home/user/file.txt')).toBe('.txt')
  })

  it('should return empty string for absolute Unix path without extension', () => {
    expect(extname('/home/user/file')).toBe('')
  })

  it('should handle absolute path with dots in directory names', () => {
    expect(extname('/home/user.name/file.txt')).toBe('.txt')
  })

  // Windows path cases (backslash separators)
  it('should return extension for Windows path with backslashes', () => {
    expect(extname('C:\\Users\\user\\file.txt')).toBe('.txt')
  })

  it('should return empty string for Windows path without extension', () => {
    expect(extname('C:\\Users\\user\\file')).toBe('')
  })

  it('should handle Windows path with dots in directory names', () => {
    expect(extname('C:\\Users\\user.name\\file.txt')).toBe('.txt')
  })

  it('should treat hidden file in Windows path correctly', () => {
    // The custom extname treats \ as a path separator, so .gitignore
    // starts at the basename start and has no extension.
    expect(extname('C:\\Users\\user\\.gitignore')).toBe('')
  })

  it('should handle Windows path with hidden file that has extension', () => {
    expect(extname('C:\\Users\\user\\.config.json')).toBe('.json')
  })

  // Consistency with path.extname
  it('should match path.extname for all standard cases', () => {
    const cases = [
      // basic
      'file.txt',
      'file.name.txt',
      'archive.tar.gz',
      'noext',
      // leading dots
      '.gitignore',
      '.hidden.txt',
      '..filename',
      '...filename',
      '..gitignore',
      // all-dot basenames
      '..',
      '...',
      '....',
      '.',
      // trailing dots
      'file.',
      'a..',
      '..file.',
      '...file.',
      // relative paths
      './file.txt',
      '../../file.js',
      '/home/user/file.txt',
      '/home/user/file',
      // path separators with dot basenames
      'foo/.',
      'foo/..',
      'foo/...',
      'foo/..filename',
      'foo/..file.',
      // Windows
      'C:\\Users\\user\\file.txt',
    ]
    for (const c of cases) {
      expect(extname(c)).toBe(path.extname(c))
    }
  })
})

// ============================================================
// basename — Strips the extension suffix from the end of filename.
// NOTE: This is NOT path.basename — it preserves directory components.
// ============================================================
describe('basename', () => {
  it('should strip extension from simple filename', () => {
    expect(basename('file.txt', '.txt')).toBe('file')
  })

  it('should strip extension from filename with relative path', () => {
    expect(basename('../../file.js', '.js')).toBe('../../file')
  })

  it('should strip extension from absolute path', () => {
    expect(basename('/home/user/file.txt', '.txt')).toBe('/home/user/file')
  })

  it('should strip extension from Windows path', () => {
    expect(basename('C:\\Users\\user\\file.txt', '.txt')).toBe('C:\\Users\\user\\file')
  })

  it('should strip only the last extension in multi-level setup', () => {
    expect(basename('archive.tar.gz', '.gz')).toBe('archive.tar')
  })

  it('should strip extension from filename with dots in directory', () => {
    expect(basename('../../dir.name/file.txt', '.txt')).toBe('../../dir.name/file')
  })

  it('should strip extension from hidden file', () => {
    expect(basename('.hidden.txt', '.txt')).toBe('.hidden')
  })

  // Edge cases
  it('should return original name when ext is empty string', () => {
    expect(basename('file.txt', '')).toBe('file.txt')
  })

  it('should handle empty filename', () => {
    expect(basename('', '.txt')).toBe('')
  })

  it('should return empty string when filename and ext are same length', () => {
    expect(basename('.txt', '.txt')).toBe('')
  })

  it('should strip characters even if ext does not match actual suffix (current behavior)', () => {
    // The function naively slices — it does not verify the suffix matches
    expect(basename('file.txt', 'xyz')).toBe('file.')
  })
})

// ============================================================
// getMultiLevelExtname — Multi-level file extension detection
// ============================================================
describe('getMultiLevelExtname', () => {
  // Basic cases (existing)
  it('should return the correct extension for single level', () => {
    expect(getMultiLevelExtname('testfile.txt')).toBe('.txt')
  })

  it('should return the correct extension for multiple levels', () => {
    expect(getMultiLevelExtname('archive.tar.gz', 2)).toBe('.tar.gz')
  })

  it('should return empty string when no extension exists', () => {
    expect(getMultiLevelExtname('noext')).toBe('')
  })

  it('should return empty string when level is 0', () => {
    expect(getMultiLevelExtname('testfile.txt', 0)).toBe('')
  })

  it('should return full filename when level exceeds actual extension levels', () => {
    expect(getMultiLevelExtname('file.tar.gz', 3)).toBe('.tar.gz')
  })

  // Relative path cases
  it('should handle relative path with single level', () => {
    expect(getMultiLevelExtname('../../file.txt')).toBe('.txt')
  })

  it('should handle relative path with multi-level extension', () => {
    expect(getMultiLevelExtname('../../../archive.tar.gz', 2)).toBe('.tar.gz')
  })

  it('should not be confused by dots in directory components', () => {
    expect(getMultiLevelExtname('../../archive.js', 2)).toBe('.js')
    expect(getMultiLevelExtname('../../../archive.ts', 3)).toBe('.ts')
  })

  it('should handle dots in directory name', () => {
    expect(getMultiLevelExtname('some.dir/file.txt')).toBe('.txt')
  })

  it('should handle dots in directory name with multi-level ext', () => {
    expect(getMultiLevelExtname('some.dir/archive.tar.gz', 2)).toBe('.tar.gz')
  })

  it('should handle mixed dots in path correctly', () => {
    expect(getMultiLevelExtname('../../dir.name/archive.js', 1)).toBe('.js')
    expect(getMultiLevelExtname('../../dir.name/archive.tar.gz', 2)).toBe('.tar.gz')
  })

  // Hidden file cases
  it('should return empty string for hidden file without secondary extension', () => {
    expect(getMultiLevelExtname('.gitignore')).toBe('')
  })

  it('should handle hidden file with real extension', () => {
    expect(getMultiLevelExtname('.hidden.txt')).toBe('.txt')
  })

  it('should handle hidden file in relative path', () => {
    expect(getMultiLevelExtname('../../.hidden.txt')).toBe('.txt')
  })

  // Windows path cases
  it('should handle Windows path with backslashes', () => {
    expect(getMultiLevelExtname('C:\\Users\\user\\file.txt')).toBe('.txt')
  })

  it('should handle Windows path with multi-level extension', () => {
    expect(getMultiLevelExtname('C:\\Users\\user\\archive.tar.gz', 2)).toBe('.tar.gz')
  })

  it('should handle Windows path without extension', () => {
    expect(getMultiLevelExtname('C:\\Users\\user\\file')).toBe('')
  })

  // Edge cases
  it('should handle filename with no dots at all', () => {
    expect(getMultiLevelExtname('Makefile')).toBe('')
  })

  it('should handle filename with consecutive dots', () => {
    expect(getMultiLevelExtname('file..txt')).toBe('.txt')
  })

  it('should handle empty string', () => {
    expect(getMultiLevelExtname('')).toBe('')
  })

  // Consistency: roundtrip via path.extname for basic cases
  it('should return same as path.extname for level=1 on standard filenames', () => {
    const cases = [
      'file.txt',
      'file.name.txt',
      'archive.tar.gz',
      'noext',
      '.gitignore',
      '.hidden.txt',
      'file.',
    ]
    for (const c of cases) {
      expect(getMultiLevelExtname(c)).toBe(path.extname(c))
    }
  })

  it('should handle filename ending with dot (matching path.extname)', () => {
    expect(getMultiLevelExtname('file.')).toBe('.')
  })
})
