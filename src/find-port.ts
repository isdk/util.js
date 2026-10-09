import net from 'net'

/**
 * Options for finding an available port.
 */
export interface FindPortOptions {
  /**
   * The maximum number of port retries when the requested port is unavailable.
   * Defaults to 10.
   */
  retryCount?: number
  /**
   * The host address to bind to when checking port availability.
   * If not specified, the server listens on all available interfaces.
   */
  host?: string
}

/**
 * A port that has just been confirmed free, together with the probe server
 * that confirmed it. Internal: the probe server is either closed right away
 * (findPort) or handed to withFreePort's bookkeeping.
 */
interface HeldPort {
  port: number
  server: net.Server
}

let lastSearch: Promise<any> = Promise.resolve()

/**
 * Finds an available port.
 *
 * @param port - The starting port number or a string representation of it. Defaults to 0 (random port).
 * @param options - Either the retry count (number) or an options object.
 * @returns A promise that resolves to the available port number.
 *
 * @remarks
 * The returned number is **advisory**. Availability is confirmed by binding a
 * temporary server, which is closed before this function resolves, so between
 * that close and the caller's own `listen()` another process can take the port.
 * The internal queue only serialises probes **within this process** — vitest
 * workers, sibling test runs and unrelated programs are not covered by it.
 *
 * If the caller does not care which port it gets, pass `0` and let the kernel
 * pick one at `listen()` time: that is atomic and has no window at all.
 * If the caller must know the number in advance, prefer {@link withFreePort},
 * which shrinks the window and recovers from the race instead of failing.
 */
export async function findPort(
  port: string | number | undefined,
  options?: number | FindPortOptions
): Promise<number> {
  // 简单的 Promise 序列化，确保同一进程内探测任务排队执行，解决并发冲突
  // 关闭探测 socket 也在串行段内：这保持了「同进程并发请求同一号码会拿到同一个结果」的一贯语义
  const result = await (lastSearch = lastSearch
    .catch(() => {})
    .then(async () => {
      const held = await _findPort(port, options)
      await closeServer(held.server)
      return held.port
    }))
  return result
}

/**
 * Reserves a port for a callback, so the callback can bind it.
 *
 * The probe socket is closed immediately before `fn` runs, which shrinks the
 * window between "confirmed free" and "the caller binds it" down to the
 * callback's own setup. If the callback then rejects with `EADDRINUSE` or
 * `EACCES` — the race still happened, or something else took the port — the
 * port number is advanced and `fn` is called again, up to `retryCount` times.
 * A race therefore costs a retry instead of failing the caller.
 *
 * @param fn - Called with the port to bind. **May run more than once**, so it
 *   must be re-runnable: release anything it acquired before rejecting, and do
 *   not accumulate state across attempts.
 * @param port - The starting port number or a string representation of it. Defaults to 0 (random port).
 * @param options - Either the retry count (number) or an options object.
 * @returns Whatever `fn` resolved to.
 *
 * @example
 * ```ts
 * await withFreePort(async (port) => {
 *   await server.start({ port, host: 'localhost' })
 *   await runAssertions()
 *   await server.stop()
 * }, 3316, { host: 'localhost' })
 * ```
 *
 * @remarks
 * A port cannot be held open *and* bound by the caller at the same time: two
 * listeners on one TCP port conflict, and Node's `net.Server` does not expose
 * `SO_REUSEPORT`. So this function reserves by retrying, not by holding.
 */
export async function withFreePort<T>(
  fn: (port: number) => T | Promise<T>,
  port?: string | number,
  options?: number | FindPortOptions
): Promise<T> {
  let retryCount = 10
  if (typeof options === 'number') {
    retryCount = options
  } else if (options && typeof options === 'object') {
    retryCount = options.retryCount ?? 10
  }

  let currentPort: string | number | undefined = port
  let lastError: any

  for (let i = 0; i <= retryCount; i++) {
    // 只有「探测」这一步排队；拿到号码后立刻让出队列，
    // 否则并发的 withFreePort 会被彼此的回调阻塞。
    const found = await (lastSearch = lastSearch
      .catch(() => {})
      .then(async () => {
        const held = await _findPort(currentPort, options)
        await closeServer(held.server)
        return held.port
      }))

    currentPort = found
    try {
      return await fn(found)
    } catch (err: any) {
      lastError = err
      if (i === retryCount || !isPortConflict(err)) {
        throw err
      }
      // 端口在关闭窗口内被别人抢走：换下一个号码重跑回调
      currentPort = found + 1
    }
  }

  /* v8 ignore next 2 */
  throw lastError
}

function isPortConflict(err: any): boolean {
  return (
    err &&
    (err.code === 'EADDRINUSE' || err.code === 'EACCES' || err.code === 'EPERM')
  )
}

async function _findPort(
  port: string | number | undefined,
  options?: number | FindPortOptions
): Promise<HeldPort> {
  let retryCount = 10
  let host: string | undefined

  if (typeof options === 'number') {
    retryCount = options
  } else if (options && typeof options === 'object') {
    retryCount = options.retryCount ?? 10
    host = options.host
  }

  let currentPort: number
  if (port === undefined) {
    currentPort = 0
  } else {
    currentPort =
      typeof port === 'string' ? parseInt(port, 10) : Math.floor(port)
    if (!(currentPort >= 0)) {
      currentPort = 0
    }
    if (currentPort > 65535) {
      throw new Error('Port out of range: ' + currentPort)
    }
  }

  for (let i = 0; i <= retryCount; i++) {
    try {
      return await tryListen(currentPort, host)
    } catch (err: any) {
      if (i === retryCount) {
        throw err
      }

      const isPermissionError = err.code === 'EACCES' || err.code === 'EPERM'
      const isAddrInUse = err.code === 'EADDRINUSE'

      if (isPermissionError || isAddrInUse) {
        if (isPermissionError && currentPort < 1024) {
          currentPort = 1024
        } else {
          currentPort++
        }

        if (currentPort > 65535) {
          throw new Error('No available ports found up to 65535', {
            cause: err,
          })
        }
      } else {
        throw err
      }
    }
  }

  /* v8 ignore next 2 */
  throw new Error('No available ports found')
}

function tryListen(port: number, host?: string): Promise<HeldPort> {
  return new Promise((resolve, reject) => {
    const server = net.createServer()
    server.unref()

    server.on('error', (err) => {
      server.close(() => reject(err))
    })

    server.listen(port, host, () => {
      const addr = server.address() as net.AddressInfo
      resolve({ port: addr.port, server })
    })
  })
}

function closeServer(server: net.Server): Promise<void> {
  return new Promise((resolve, reject) => {
    server.close((err) => {
      if (err) {
        reject(err)
      } else {
        resolve()
      }
    })
  })
}
