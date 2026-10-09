export interface FindPortOptions {
  retryCount?: number
  host?: string
}

/**
 * Browser-compatible stub for finding an available port.
 *
 * In browser environments, there is no actual TCP stack to bind to ports.
 * This implementation validates the port number and returns it if valid,
 * or returns a random available port (0-65535).
 *
 * @param port - The starting port number. Defaults to a random port.
 * @param options - Options (retryCount and host are accepted but ignored in browser).
 * @returns A promise that resolves to the validated port number.
 */
export async function findPort(
  port: string | number | undefined,
  _options?: number | FindPortOptions
): Promise<number> {
  let currentPort: number
  if (port === undefined || port === 0) {
    currentPort = Math.floor(Math.random() * 65536)
  } else {
    currentPort =
      typeof port === 'string' ? parseInt(port, 10) : Math.floor(port)
    if (!(currentPort >= 0)) {
      currentPort = Math.floor(Math.random() * 65536)
    }
    if (currentPort > 65535) {
      throw new Error('Port out of range: ' + currentPort)
    }
  }

  return currentPort
}

/**
 * Browser-compatible stub for reserving a port for a callback.
 *
 * There is no TCP stack to bind to, so there is nothing to probe and no race
 * to recover from: the validated port is handed straight to `fn`. The signature
 * mirrors the Node implementation so callers can be written portably.
 *
 * @param fn - Called with the validated port number.
 * @param port - The starting port number. Defaults to a random port.
 * @param options - Accepted but ignored in browser.
 * @returns Whatever `fn` resolved to.
 */
export async function withFreePort<T>(
  fn: (port: number) => T | Promise<T>,
  port?: string | number,
  options?: number | FindPortOptions
): Promise<T> {
  return await fn(await findPort(port, options))
}
