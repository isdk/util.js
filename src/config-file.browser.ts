import { getMultiLevelExtname } from './get-multi-level-extname'
import { parseYaml, stringifyYaml } from './yaml'
import { parseFrontMatter } from './front-matter'

function parseJson(content: string) {
  return JSON.parse(content)
}

export type StringifyFunc = (content: any) => string

export interface LoadConfigFileOptions {
  extLevel?: number
  externalFile?: string
}

/**
 * A browser-compatible in-memory configuration file utility.
 * Uses a Map as the backing store instead of the filesystem.
 *
 * @example
 * ```typescript
 * ConfigFile.saveSync('config.yaml', { key: 'value' });
 * const config = ConfigFile.loadSync('config.yaml');
 * console.log(config); // { key: 'value' }
 * ```
 */
export class ConfigFile {
  /**
   * A record of registered stringify functions for different file extensions.
   */
  static stringifys: Record<string, StringifyFunc> = {}

  /**
   * In-memory storage for configuration files.
   * @internal
   */
  static store: Map<string, string> = new Map()

  /**
   * Registered parsers for different file extensions.
   * @internal
   */
  static parsers: Record<string, (content: string) => any> = {}

  /**
   * Registers a parser and stringifier for specific file extensions.
   *
   * @param extname - The file extension(s) to register the parser and stringifier for.
   * @param parser - A function that parses the file content into an object.
   * @param stringify - A function that converts an object back into file content.
   */
  static register(
    extname: string | string[],
    parser: (content: string) => any,
    stringify: StringifyFunc
  ) {
    if (typeof extname === 'string') {
      extname = [extname]
    }
    for (const ext of extname) {
      this.parsers[ext] = parser
      this.stringifys[ext] = stringify
    }
  }

  /**
   * Loads a configuration file from in-memory storage.
   *
   * @param filename - The path to the configuration file.
   * @param options - Additional options for loading the configuration file.
   * @returns The parsed configuration object, or undefined if not found.
   */
  static loadSync(filename: string, options?: LoadConfigFileOptions) {
    return loadConfigFile(filename, options)
  }

  /**
   * Saves a configuration object to in-memory storage.
   *
   * @param filename - The path where the configuration file should be saved.
   * @param config - The configuration object to save.
   * @param options - Additional options for saving the configuration file.
   * @returns The final filename where the configuration was saved.
   */
  static saveSync(
    filename: string,
    config: any,
    options?: LoadConfigFileOptions
  ) {
    return saveConfigFile(filename, config, options)
  }

  /**
   * Checks if a configuration file exists in in-memory storage.
   *
   * @param filename - The path to the configuration file to check for existence.
   * @param options - Optional configuration options.
   * @returns `true` if the configuration file exists, `false` otherwise.
   */
  static existsSync(filename: string, options?: LoadConfigFileOptions) {
    filename = normalizeFilenameWithoutExt(filename, options?.extLevel)
    return this.hasStoreFile(filename)
  }

  /**
   * Checks if a file exists in the store.
   * @internal
   */
  static hasStoreFile(filename: string): boolean {
    const foundExt = Object.keys(this.parsers).find((ext) =>
      this.store.has(filename + ext)
    )
    return foundExt !== undefined
  }

  /**
   * Finds the full store path for a filename.
   * @internal
   */
  static findStoreFilename(filename: string): string | undefined {
    for (const ext of Object.keys(this.parsers)) {
      const fullPath = filename + ext
      if (this.store.has(fullPath)) {
        return fullPath
      }
    }
    return undefined
  }
}

ConfigFile.register(['.yml', '.yaml'], parseYaml, stringifyYaml)
ConfigFile.register(['.json'], parseJson, (obj) => JSON.stringify(obj, null, 2))

function normalizeYamlFilename(filename: string, extLevel = 1) {
  if (filename[0] === '.') {
    extLevel++
  }
  let extname = getMultiLevelExtname(filename, extLevel)
  if (!extname || extname.split('.').length <= 1) {
    filename += '.yaml'
    extname = '.yaml'
  }
  const result = new String(filename) as string & { extname: string }
  result.extname = extname
  return result
}

function normalizeFilenameWithoutExt(filename: string, extLevel: number = 1) {
  if (filename[0] === '.') {
    extLevel++
  }
  const extname = getMultiLevelExtname(filename, extLevel)
  if (extname && extname.split('.').length > 1) {
    filename = filename.slice(0, -extname.length)
  }
  return filename
}

function saveConfigFile(
  filename: string,
  config: any,
  { extLevel = 1 }: LoadConfigFileOptions = {}
) {
  const _filename = normalizeYamlFilename(filename, extLevel)
  const extname = _filename.extname
  filename = _filename.toString()

  const stringify = ConfigFile.stringifys[extname]
  if (stringify) {
    config = stringify(config)
  } else {
    throw new Error(`${filename} unsupported mime type: ${extname}`)
  }

  ConfigFile.store.set(filename, config)
  return filename
}

function loadConfigFile(
  filename: string,
  { extLevel = 1, externalFile }: LoadConfigFileOptions = {}
) {
  filename = normalizeFilenameWithoutExt(filename, extLevel)

  const fullPath = ConfigFile.findStoreFilename(filename)
  let result: any
  if (fullPath) {
    const ext = fullPath.slice(filename.length)
    const parser = ConfigFile.parsers[ext]
    const content = ConfigFile.store.get(fullPath)
    if (parser && content != null) {
      result = parser(content)
    }
  }

  if (!result && externalFile) {
    if (ConfigFile.store.has(externalFile)) {
      const data = parseFrontMatter(ConfigFile.store.get(externalFile)!).data
      if (Object.keys(data).length) {
        result = data
      }
    }
  }
  return result
}
