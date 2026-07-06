/**
 * A browser-compatible in-memory file entry.
 * Analogous to fs.Dirent in Node.js.
 */
export interface BrowserDirent {
  name: string
  isFile: () => boolean
  isDirectory: () => boolean
}

/**
 * A handler function for asynchronous folder traversal.
 * @param filePath - The virtual path of the file or directory.
 * @param entry - The directory entry (file or folder).
 * @returns Returns `true` to stop further traversal, or `false`/`void` to continue.
 */
export type TraverseFolderHandler = (
  filePath: string,
  entry: BrowserDirent
) => boolean | void | Promise<boolean | void>

/**
 * A handler function for synchronous folder traversal.
 * @param filePath - The virtual path of the file or directory.
 * @param entry - The directory entry (file or folder).
 * @returns Returns `true` to stop further traversal, or `false` to continue.
 */
export type TraverseFolderSyncHandler = (
  filePath: string,
  entry: BrowserDirent
) => boolean | void

/**
 * In-memory virtual file tree for browser-based folder traversal.
 * Allows setting up a mock file structure for testing or demo purposes.
 */
export class VirtualFileSystem {
  private static root: Map<string, BrowserDirent[]> = new Map()

  /**
   * Registers a directory with its file entries in the virtual filesystem.
   *
   * @param dirPath - The virtual directory path.
   * @param entries - The file/directory entries in this directory.
   */
  static register(dirPath: string, entries: BrowserDirent[]) {
    this.root.set(dirPath, entries)
  }

  /**
   * Clears all registered virtual directories.
   */
  static clear() {
    this.root.clear()
  }

  /**
   * Reads the contents of a virtual directory.
   * @param dirPath - The virtual directory path.
   * @returns The entries in the directory, or undefined if not found.
   */
  static read(dirPath: string): BrowserDirent[] | undefined {
    return this.root.get(dirPath)
  }

  /**
   * Checks if a virtual directory exists.
   * @param dirPath - The virtual directory path.
   */
  static exists(dirPath: string): boolean {
    return this.root.has(dirPath)
  }
}

/**
 * Traverses a virtual folder asynchronously.
 * Uses VirtualFileSystem as the backing store.
 *
 * @param directoryPath - The root directory to start traversal.
 * @param fileHandler - A handler function called for each file/directory.
 */
export async function traverseFolder(
  directoryPath: string,
  fileHandler: TraverseFolderHandler
) {
  const files = VirtualFileSystem.read(directoryPath)
  if (!files) return

  for (const entry of files) {
    const filePath = directoryPath.replace(/\/$/, '') + '/' + entry.name
    try {
      if (entry.isDirectory()) {
        const stopped = await fileHandler(filePath, entry)
        if (!stopped) {
          await traverseFolder(filePath, fileHandler)
        }
      } else {
        const stopped = await fileHandler(filePath, entry)
        if (stopped === true) {
          break
        }
      }
    } catch (err) {
      console.error(`Error processing file: ${filePath}`)
      console.error(err)
    }
  }
}

/**
 * Traverses a virtual folder synchronously.
 * Uses VirtualFileSystem as the backing store.
 *
 * @param directoryPath - The root directory to start traversal.
 * @param fileHandler - A handler function called for each file/directory.
 */
export function traverseFolderSync(
  directoryPath: string,
  fileHandler: TraverseFolderSyncHandler
) {
  const files = VirtualFileSystem.read(directoryPath)
  if (!files) return

  for (const entry of files) {
    const filePath = directoryPath.replace(/\/$/, '') + '/' + entry.name
    try {
      if (entry.isDirectory()) {
        const stopped = fileHandler(filePath, entry)
        if (!stopped) {
          traverseFolderSync(filePath, fileHandler)
        }
      } else {
        const stopped = fileHandler(filePath, entry)
        if (stopped === true) {
          break
        }
      }
    } catch (err) {
      console.error(`Error processing file: ${filePath}`)
      console.error(err)
    }
  }
}
