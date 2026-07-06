import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  VirtualFileSystem,
  traverseFolder,
  traverseFolderSync,
  type BrowserDirent,
} from './traverse-folder.browser'

function createFile(name: string): BrowserDirent {
  return {
    name,
    isFile: () => true,
    isDirectory: () => false,
  }
}

function createDir(name: string): BrowserDirent {
  return {
    name,
    isFile: () => false,
    isDirectory: () => true,
  }
}

describe('VirtualFileSystem', () => {
  beforeEach(() => {
    VirtualFileSystem.clear()
  })

  it('should register and read directory contents', () => {
    const files = [createFile('file1.txt'), createFile('file2.txt')]
    VirtualFileSystem.register('/mock/path', files)

    const result = VirtualFileSystem.read('/mock/path')
    expect(result).toEqual(files)
  })

  it('should return undefined for non-existent directory', () => {
    const result = VirtualFileSystem.read('/nonexistent')
    expect(result).toBeUndefined()
  })

  it('should check directory existence', () => {
    VirtualFileSystem.register('/mock/path', [createFile('test.txt')])

    expect(VirtualFileSystem.exists('/mock/path')).toBe(true)
    expect(VirtualFileSystem.exists('/nonexistent')).toBe(false)
  })

  it('should clear all registered directories', () => {
    VirtualFileSystem.register('/mock/path', [createFile('test.txt')])
    VirtualFileSystem.clear()

    expect(VirtualFileSystem.exists('/mock/path')).toBe(false)
  })

  it('should overwrite existing directory on re-register', () => {
    VirtualFileSystem.register('/mock/path', [createFile('old.txt')])
    VirtualFileSystem.register('/mock/path', [createFile('new.txt')])

    const result = VirtualFileSystem.read('/mock/path')
    expect(result).toHaveLength(1)
    expect(result![0].name).toBe('new.txt')
  })
})

describe('traverseFolder (async, browser)', () => {
  beforeEach(() => {
    VirtualFileSystem.clear()
  })

  it('should traverse all files and directories asynchronously', async () => {
    const mockFiles = [
      createFile('file1.txt'),
      createFile('file2.txt'),
      createDir('subdir'),
    ]
    VirtualFileSystem.register('/mock/path', mockFiles)

    const handlerMock = vi.fn().mockImplementation(() => false)

    await traverseFolder('/mock/path', handlerMock)

    expect(handlerMock).toHaveBeenCalledTimes(3)
    expect(handlerMock).toHaveBeenCalledWith(
      '/mock/path/file1.txt',
      mockFiles[0]
    )
    expect(handlerMock).toHaveBeenCalledWith(
      '/mock/path/file2.txt',
      mockFiles[1]
    )
    expect(handlerMock).toHaveBeenCalledWith(
      '/mock/path/subdir',
      mockFiles[2]
    )
  })

  it('should stop traversal when handler returns true', async () => {
    const mockFiles = [
      createFile('file1.txt'),
      createFile('file2.txt'),
      createFile('file3.txt'),
    ]
    VirtualFileSystem.register('/mock/path', mockFiles)

    const handlerMock = vi
      .fn()
      .mockImplementation((filePath: string) => filePath.endsWith('file2.txt'))

    await traverseFolder('/mock/path', handlerMock)

    expect(handlerMock).toHaveBeenCalledTimes(2) // Stops after file2.txt
  })

  it('should handle empty directory', async () => {
    VirtualFileSystem.register('/empty', [])

    const handlerMock = vi.fn()
    await traverseFolder('/empty', handlerMock)

    expect(handlerMock).not.toHaveBeenCalled()
  })

  it('should do nothing for non-existent directory', async () => {
    const handlerMock = vi.fn()
    await traverseFolder('/nonexistent', handlerMock)

    expect(handlerMock).not.toHaveBeenCalled()
  })

  it('should recursively traverse subdirectories', async () => {
    const rootFiles = [createDir('subdir')]
    const subdirFiles = [createFile('nested.txt')]
    VirtualFileSystem.register('/root', rootFiles)
    VirtualFileSystem.register('/root/subdir', subdirFiles)

    const handlerMock = vi.fn().mockImplementation(() => false)

    await traverseFolder('/root', handlerMock)

    expect(handlerMock).toHaveBeenCalledTimes(2)
    expect(handlerMock).toHaveBeenCalledWith('/root/subdir', rootFiles[0])
    expect(handlerMock).toHaveBeenCalledWith('/root/subdir/nested.txt', subdirFiles[0])
  })

  it('should stop recursive traversal when directory handler returns true', async () => {
    const rootFiles = [createDir('subdir')]
    const subdirFiles = [createFile('nested.txt')]
    VirtualFileSystem.register('/root', rootFiles)
    VirtualFileSystem.register('/root/subdir', subdirFiles)

    // Return true for the directory entry to stop recursion
    const handlerMock = vi.fn().mockImplementation((_filePath, entry) => {
      return entry.isDirectory()
    })

    await traverseFolder('/root', handlerMock)

    // Should only be called for the directory, not the nested file
    expect(handlerMock).toHaveBeenCalledTimes(1)
    expect(handlerMock).toHaveBeenCalledWith('/root/subdir', rootFiles[0])
  })
})

describe('traverseFolderSync (browser)', () => {
  beforeEach(() => {
    VirtualFileSystem.clear()
  })

  it('should traverse all files and directories synchronously', () => {
    const mockFiles = [
      createFile('file1.txt'),
      createFile('file2.txt'),
      createDir('subdir'),
    ]
    VirtualFileSystem.register('/mock/path', mockFiles)

    const handlerMock = vi.fn().mockImplementation(() => false)

    traverseFolderSync('/mock/path', handlerMock)

    expect(handlerMock).toHaveBeenCalledTimes(3)
    expect(handlerMock).toHaveBeenCalledWith(
      '/mock/path/file1.txt',
      mockFiles[0]
    )
    expect(handlerMock).toHaveBeenCalledWith(
      '/mock/path/file2.txt',
      mockFiles[1]
    )
    expect(handlerMock).toHaveBeenCalledWith(
      '/mock/path/subdir',
      mockFiles[2]
    )
  })

  it('should stop traversal when handler returns true', () => {
    const mockFiles = [
      createFile('file1.txt'),
      createFile('file2.txt'),
      createFile('file3.txt'),
    ]
    VirtualFileSystem.register('/mock/path', mockFiles)

    const handlerMock = vi
      .fn()
      .mockImplementation((filePath: string) => filePath.endsWith('file2.txt'))

    traverseFolderSync('/mock/path', handlerMock)

    expect(handlerMock).toHaveBeenCalledTimes(2) // Stops after file2.txt
  })

  it('should handle empty directory', () => {
    VirtualFileSystem.register('/empty', [])

    const handlerMock = vi.fn()
    traverseFolderSync('/empty', handlerMock)

    expect(handlerMock).not.toHaveBeenCalled()
  })

  it('should do nothing for non-existent directory', () => {
    const handlerMock = vi.fn()
    traverseFolderSync('/nonexistent', handlerMock)

    expect(handlerMock).not.toHaveBeenCalled()
  })

  it('should recursively traverse subdirectories synchronously', () => {
    const rootFiles = [createDir('subdir')]
    const subdirFiles = [createFile('nested.txt')]
    VirtualFileSystem.register('/root', rootFiles)
    VirtualFileSystem.register('/root/subdir', subdirFiles)

    const handlerMock = vi.fn().mockImplementation(() => false)

    traverseFolderSync('/root', handlerMock)

    expect(handlerMock).toHaveBeenCalledTimes(2)
    expect(handlerMock).toHaveBeenCalledWith('/root/subdir', rootFiles[0])
    expect(handlerMock).toHaveBeenCalledWith('/root/subdir/nested.txt', subdirFiles[0])
  })
})
