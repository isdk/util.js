import { beforeEach, describe, expect, it } from 'vitest'
import { ConfigFile } from './config-file.browser'

describe('ConfigFile (browser)', () => {
  beforeEach(() => {
    // Clear the in-memory store and reset registered parsers/stringifiers
    ConfigFile.store.clear()
    ConfigFile.parsers = {}
    ConfigFile.stringifys = {}
    // Re-register default parsers
    ConfigFile.register(['.yml', '.yaml'], (content: string) => {
      // Simple YAML parser for test purposes
      const result: Record<string, any> = {}
      for (const line of content.split('\n')) {
        const [key, ...rest] = line.split(': ')
        if (key && rest.length > 0) {
          result[key.trim()] = rest.join(': ').trim()
        }
      }
      return result
    }, (obj: any) => {
      return Object.entries(obj).map(([k, v]) => `${k}: ${v}`).join('\n')
    })
    ConfigFile.register(['.json'], JSON.parse, (obj: any) => JSON.stringify(obj, null, 2))
  })

  const mockFilePath = './mock/config.yaml'
  const mockContent = { key: 'value' }

  describe('register', () => {
    it('should register parser and stringifier for a single extension', () => {
      const mockParser = (content: string) => ({ parsed: content })
      const mockStringify = (obj: any) => JSON.stringify(obj)

      ConfigFile.register('.test', mockParser, mockStringify)

      expect(ConfigFile.stringifys['.test']).toBe(mockStringify)
      expect(ConfigFile.parsers['.test']).toBe(mockParser)
    })

    it('should register parser and stringifier for multiple extensions', () => {
      const mockParser = (content: string) => ({ parsed: content })
      const mockStringify = (obj: any) => JSON.stringify(obj)

      ConfigFile.register(['.test1', '.test2'], mockParser, mockStringify)

      expect(ConfigFile.stringifys['.test1']).toBe(mockStringify)
      expect(ConfigFile.stringifys['.test2']).toBe(mockStringify)
      expect(ConfigFile.parsers['.test1']).toBe(mockParser)
      expect(ConfigFile.parsers['.test2']).toBe(mockParser)
    })
  })

  describe('saveSync', () => {
    it('should save a file with the correct content and extension', () => {
      const savedFile = ConfigFile.saveSync(mockFilePath, mockContent)

      expect(savedFile).toBe(mockFilePath)
      // Verify the file was stored in memory
      expect(ConfigFile.store.has(mockFilePath)).toBe(true)
    })

    it('should throw an error for unsupported file types', () => {
      const invalidFilePath = './mock/unsupported.xyz'

      // Remove default parsers to test this
      delete ConfigFile.parsers['.xyz']
      expect(() => ConfigFile.saveSync(invalidFilePath, mockContent)).toThrow(
        `${invalidFilePath} unsupported mime type: .xyz`
      )
    })

    it('should add .yaml extension when no extension is provided', () => {
      // When no extension is detected, it defaults to .yaml
      const filePath = 'config'
      const savedFile = ConfigFile.saveSync(filePath, mockContent)
      expect(savedFile).toBe('config.yaml')
      expect(ConfigFile.store.has('config.yaml')).toBe(true)
    })
  })

  describe('loadSync', () => {
    it('should load a saved configuration file successfully', () => {
      // First save a config
      ConfigFile.saveSync(mockFilePath, mockContent)

      // Then load it
      const result = ConfigFile.loadSync(mockFilePath)

      expect(result).toBeDefined()
      expect(result).toHaveProperty('key', 'value')
    })

    it('should return undefined if the file does not exist', () => {
      const result = ConfigFile.loadSync('./nonexistent/config.yaml')

      expect(result).toBeUndefined()
    })

    it('should attempt to load from external file fallback', () => {
      // Save the external file first
      ConfigFile.store.set('README.md', '---\nkey: externalValue\n---')

      const result = ConfigFile.loadSync(mockFilePath, {
        externalFile: 'README.md',
      })

      expect(result).toEqual({ key: 'externalValue' })
    })

    it('should load JSON config files', () => {
      const jsonPath = './mock/config.json'
      const jsonContent = { name: 'test', count: 42 }

      ConfigFile.saveSync(jsonPath, jsonContent)

      const result = ConfigFile.loadSync(jsonPath)
      expect(result).toEqual(jsonContent)
    })
  })

  describe('existsSync', () => {
    it('should return true for an existing configuration file', () => {
      ConfigFile.saveSync(mockFilePath, mockContent)

      expect(ConfigFile.existsSync(mockFilePath)).toBe(true)
    })

    it('should return false for a non-existent configuration file', () => {
      expect(ConfigFile.existsSync('./nonexistent/config.yaml')).toBe(false)
    })
  })

  describe('full roundtrip', () => {
    it('should support save → load → check existence roundtrip', () => {
      const config = { name: 'test-app', version: '1', enabled: 'true' }

      // Save
      const savedPath = ConfigFile.saveSync('./app/config.yaml', config)
      expect(savedPath).toBe('./app/config.yaml')

      // Check existence
      expect(ConfigFile.existsSync('./app/config.yaml')).toBe(true)

      // Load
      const loaded = ConfigFile.loadSync('./app/config.yaml')
      expect(loaded).toHaveProperty('name', 'test-app')
      expect(loaded).toHaveProperty('version', '1')
      expect(loaded).toHaveProperty('enabled', 'true')
    })
  })
})
