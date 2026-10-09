import { describe, test, expect } from 'vitest'
import { findPort, withFreePort } from './find-port.browser'

describe('findPort (browser)', () => {
  // --- Input validation ---

  test('should return the same port if it is valid', async () => {
    const port = await findPort(13000)
    expect(port).toBe(13000)
  })

  test('should return a random available port when port is 0', async () => {
    const port = await findPort(0)
    expect(port).toBeGreaterThan(0)
    expect(port).toBeLessThanOrEqual(65535)
  })

  test('should return a random available port when port is undefined', async () => {
    const port = await findPort(undefined as any)
    expect(port).toBeGreaterThan(0)
    expect(port).toBeLessThanOrEqual(65535)
  })

  test('should handle string port numbers (including float strings)', async () => {
    expect(await findPort('13200')).toBe(13200)
    expect(await findPort('13200.9')).toBe(13200)
  })

  test('should handle invalid numeric inputs', async () => {
    const port = await findPort(-10)
    expect(port).toBeGreaterThan(0)
    expect(port).toBeLessThanOrEqual(65535)
    expect(await findPort(3000.7)).toBe(3000)
  })

  test('should handle NaN-like string inputs', async () => {
    const port = await findPort('abc' as any)
    expect(port).toBeGreaterThan(0)
    expect(port).toBeLessThanOrEqual(65535)
  })

  test('should throw if starting port is out of range', async () => {
    await expect(findPort(70000)).rejects.toThrow('Port out of range')
  })

  // --- Options are accepted but ignored in browser ---

  test('should accept options without affecting result', async () => {
    // In browser mode, options like host and retryCount are accepted but ignored
    const port = await findPort(13300, { host: '127.0.0.1' })
    expect(port).toBe(13300)
  })

  test('should accept retryCount in number format (legacy)', async () => {
    const port = await findPort(13400, 5)
    expect(port).toBe(13400)
  })

  // --- Edge cases ---

  test('should return a port within valid range for random ports', async () => {
    // Run multiple times to ensure consistent behavior
    for (let i = 0; i < 10; i++) {
      const port = await findPort(undefined)
      expect(port).toBeGreaterThanOrEqual(0)
      expect(port).toBeLessThanOrEqual(65535)
    }
  })
})

describe('withFreePort (browser)', () => {
  test('should hand the validated port to the callback and return its value', async () => {
    const seen: number[] = []
    const result = await withFreePort((port) => {
      seen.push(port)
      return `bound:${port}`
    }, 13000)

    expect(seen).toEqual([13000])
    expect(result).toBe('bound:13000')
  })

  test('should accept options without affecting the port', async () => {
    const port = await withFreePort((p) => p, 13300, { host: '127.0.0.1' })
    expect(port).toBe(13300)
  })

  test('should hand out a random valid port when no port is given', async () => {
    const port = await withFreePort((p) => p)
    expect(port).toBeGreaterThan(0)
    expect(port).toBeLessThanOrEqual(65535)
  })

  test('should throw if starting port is out of range', async () => {
    await expect(withFreePort((p) => p, 70000)).rejects.toThrow(
      'Port out of range'
    )
  })

  test('should propagate callback errors', async () => {
    await expect(
      withFreePort(() => Promise.reject(new Error('boom')))
    ).rejects.toThrow('boom')
  })
})
