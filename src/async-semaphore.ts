import { isAsync } from 'util-ex'
import { EventEmitter } from 'events-ex'
import { Deque } from './deque'
import { AbortError } from '@isdk/common-error'

// async-sema Released under MIT
// https://github.com/vercel/async-sema/blob/main/src/index.ts

/**
 * Default pre-allocated capacity for the internal waiting queue of the semaphore.
 * Used when no capacity is specified in the options.
 */
export const DefaultAsyncSemaphoreCapacity = 32

/**
 * Type definition for a readiness check function.
 * Can be a synchronous or asynchronous function. Returns `true` when the semaphore is ready to accept new requests.
 */
export type SemaphoreIsReadyFuncType = () => Promise<boolean> | boolean

/**
 * Internal helper to check if a value is a function.
 * @param x - The value to check.
 * @returns `true` if the value is a function.
 */
function isFn(x: any) {
  return typeof x === 'function'
}

/**
 * Default token initialization function.
 * Returns the string `'1'` as the default token.
 */
function defaultInit() {
  return '1'
}

/**
 * Configuration options for a binary semaphore.
 */
export interface BinarySemaphoreOptions {
  /**
   * Token initialization function.
   * Called when the semaphore is released and there are no waiting tasks and no token is provided.
   * Defaults to `() => '1'`.
   */
  initFn?: () => any
  /**
   * Optional pause callback.
   * Called when the waiting queue starts to accumulate (the first task enters the queue).
   * Used to notify the upstream to stop sending data, preventing excessive pending Promises
   * that could lead to memory pressure.
   */
  pauseFn?: () => void
  /**
   * Optional resume callback.
   * Called when the semaphore has available slots and `pauseFn` was previously invoked.
   * Must be provided together with `pauseFn`.
   */
  resumeFn?: () => void
  /**
   * Initial pre-allocated capacity for the internal waiting queue.
   * Useful in high-performance scenarios where the expected concurrency is known in advance,
   * reducing dynamic resizing overhead.
   */
  capacity?: number
}

/**
 * Options for acquiring the semaphore.
 */
export interface BinarySemaphoreAcquireOptions {
  /**
   * Optional `AbortSignal` to cancel the acquire operation.
   * If the signal is aborted before a token is acquired, the returned Promise will be rejected
   * with an `AbortError`.
   */
  signal?: AbortSignal
  /**
   * Allows extending with additional custom options.
   */
  [n: string]: any
}

/**
 * Options for releasing the semaphore.
 */
export interface BinarySemaphoreReleaseOptions {
  /**
   * Optional token to return. If a custom `initFn` is used, the corresponding token should
   * be provided when releasing.
   */
  token?: any
  /**
   * Allows extending with additional custom options.
   */
  [n: string]: any
}

/**
 * Interface for a semaphore release function.
 * It is itself a callable function and also carries release options as properties.
 */
export interface BinarySemaphoreReleaserFunc extends BinarySemaphoreReleaseOptions {
  /**
   * Call this function to release the semaphore.
   */
  (): void
}

/**
 * Configuration options for a counting semaphore, extending binary semaphore options.
 */
export interface SemaphoreOptions extends BinarySemaphoreOptions {
  /**
   * The maximum number of concurrent acquisitions allowed.
   * Specifies how many callers can acquire the semaphore simultaneously.
   */
  maxConcurrency?: number
  /**
   * Optional readiness check function.
   * Called before attempting to acquire a token. If it returns `false` (or a Promise that resolves to `false`),
   * the acquisition will not proceed immediately.
   */
  isReadyFn?: SemaphoreIsReadyFuncType
}

/**
 * Structure of an internal waiting task item.
 */
export interface SemaphoreTaskItem extends BinarySemaphoreAcquireOptions {
  /**
   * Resolve function called on successful acquisition, receiving the release function.
   */
  resolve: (value: any) => void
  /**
   * Reject function called when acquisition fails (e.g., on abort).
   */
  reject: (reason?: any) => void
  /**
   * Token associated with this task.
   */
  token?: any
}

/**
 * Binary Semaphore implementation.
 *
 * A binary semaphore allows only one caller to acquire successfully at any time (similar to a mutex).
 * It provides acquire/release mechanisms and manages a waiting queue, with back-pressure support
 * via `pauseFn`/`resumeFn`.
 *
 * @example
 * ```ts
 * const semaphore = new BinarySemaphore();
 *
 * async function performTask(data: string) {
 *   const release = await semaphore.acquire();
 *   try {
 *     console.log('Processing:', data);
 *     // ... perform async work
 *   } finally {
 *     release();
 *   }
 * }
 * ```
 */
export class BinarySemaphore {
  /** The queue of tasks waiting to acquire the semaphore. */
  readonly waiting: Deque<SemaphoreTaskItem | undefined>
  /** The current free token. For a binary semaphore, only one token is held at a time. */
  protected free: any
  /** Internal event emitter for coordinating release and dispatch logic. */
  protected emitter: EventEmitter
  /** Whether the default token initialization function is being used. */
  protected useDefaultTokens: boolean
  /** Pause callback invoked when the backlog accumulates. */
  protected pauseFn?: () => void
  /** Resume callback invoked when capacity becomes available. */
  protected resumeFn?: () => void
  /** Token initialization function. */
  protected initTokenFn: (token?: any) => void
  /** Whether the semaphore is currently paused. */
  protected paused: boolean
  /** The total count of active (acquired but not released) operations. */
  protected _activeCount: number

  /**
   * Creates a new binary semaphore instance.
   *
   * @param options - Configuration options.
   * @throws {Error} If only one of `pauseFn` or `resumeFn` is provided (both must be set together).
   */
  constructor(options: BinarySemaphoreOptions = {}) {
    const {
      initFn = defaultInit,
      pauseFn,
      resumeFn,
      capacity = DefaultAsyncSemaphoreCapacity,
    } = options

    if (isFn(pauseFn) !== isFn(resumeFn)) {
      throw new Error('pauseFn and resumeFn must be both set for pausing')
    }

    this.waiting = new Deque(capacity)
    this.emitter = new EventEmitter()
    this.useDefaultTokens = initFn === defaultInit
    this.pauseFn = pauseFn
    this.resumeFn = resumeFn
    this.initTokenFn = initFn
    this.paused = false
    this._activeCount = 0
    this.initFree(options)
    this.init(options)
  }

  /**
   * Initializes the free token. Called in the constructor.
   * @param options - Configuration options.
   */
  initFree(options?: BinarySemaphoreOptions) {
    this.free = this.initTokenFn()
  }

  /**
   * Internal handler executed when the semaphore is released.
   * Checks the waiting queue: if there is a task, dispatches the token to it;
   * otherwise, returns the token to the free pool and conditionally calls `resumeFn`.
   *
   * @param options - Release options, may include a token.
   */
  onReleased(options?: BinarySemaphoreReleaseOptions) {
    const token = options?.token
    const task = this.waiting.shift(true)

    if (task) {
      this._dispatchTask(task, options)
    } else {
      if (this.resumeFn && this.paused) {
        this.paused = false
        this.resumeFn()
      }

      this.unlock(token)
    }
  }

  /**
   * Initializes event listeners. Called in the constructor.
   * @param options - Configuration options.
   */
  init(options: BinarySemaphoreOptions) {
    this.emitter.on('release', (item?: Partial<SemaphoreTaskItem>) => {
      this.onReleased(item)
    })
  }

  /**
   * Creates a new release function.
   * Ensures the release logic is only executed once and carries the relevant release options.
   *
   * @param options - Release options.
   * @returns A callable release function.
   * @internal
   */
  _newReleaser(options?: BinarySemaphoreReleaseOptions) {
    let called = false
    const releaser = () => {
      if (called) return
      called = true

      this.release(options)
    }
    if (options) {
      Object.assign(releaser, options)
    }

    return releaser as BinarySemaphoreReleaserFunc
  }

  /**
   * Dispatches a token to a waiting task.
   *
   * @param task - The waiting task item.
   * @param options - Options passed during release.
   * @internal
   */
  _dispatchTask(
    task: SemaphoreTaskItem,
    options?: BinarySemaphoreReleaseOptions
  ) {
    const { resolve } = task
    resolve(this._newReleaser(options))
  }

  /**
   * Locks the semaphore by attempting to extract a token from the free pool.
   *
   * @param options - Acquire options.
   * @returns The token if available, otherwise `undefined`.
   */
  lock(options?: BinarySemaphoreAcquireOptions) {
    const free = this.free
    if (free) {
      this.free = undefined
      return free
    }
  }

  /**
   * Unlocks the semaphore by returning a token to the free pool.
   *
   * @param token - The token to return. If not provided, a new one is generated using the initialization function.
   */
  unlock(token?: any) {
    this.free = this.useDefaultTokens ? '1' : (token ?? this.initTokenFn())
  }

  /**
   * Attempts to acquire the semaphore immediately.
   *
   * If the semaphore is not currently available, returns `undefined` immediately without entering the waiting queue.
   *
   * @param options - Acquire options.
   * @returns The token if acquired, or `undefined` if the semaphore is unavailable.
   */
  tryAcquire(options?: BinarySemaphoreAcquireOptions): any | undefined {
    return this.lock(options)
  }

  /**
   * Acquires the semaphore.
   *
   * If the semaphore is currently available, the promise resolves immediately.
   * Otherwise, the caller is added to the waiting queue until a token is released.
   *
   * Flow:
   * 1. Increments the active count.
   * 2. Attempts immediate token acquisition via `tryAcquire`.
   * 3. If `tryAcquire` returns an async result (detected by `isAsync`), waits for it to resolve.
   * 4. If no token is obtained, pushes the task into the `waiting` queue and handles optional `AbortSignal`.
   * 5. If this is the first task in the queue and `pauseFn` is defined, triggers the pause callback.
   *
   * @param options - Acquire options, may include `signal` for cancellation.
   * @returns A Promise that resolves to a release function (`BinarySemaphoreReleaserFunc`).
   */
  async acquire(options?: BinarySemaphoreAcquireOptions) {
    this._activeCount++
    const signal = options?.signal
    const addTaskToWait = (task: SemaphoreTaskItem) => {
      if (this.pauseFn && !this.paused) {
        this.paused = true
        this.pauseFn()
      }

      const index = this.waiting.push(task)
      const reject = task.reject
      if (signal) {
        signal.addEventListener('abort', () => {
          this.waiting[index] = undefined
          const reason =
            signal.reason instanceof Error
              ? signal.reason
              : new AbortError(signal.reason || 'aborted')
          ;(signal as any).alreadyRejected = true
          reject(reason)
        })
      }
      return index
    }

    const token = this.tryAcquire(options)
    const isAsyncToken = token && isAsync(token)
    const newPromise = (token?: any) =>
      new Promise<BinarySemaphoreReleaserFunc>((resolve, reject) => {
        const task: SemaphoreTaskItem = { ...options, resolve, reject, token }
        if (token === undefined) {
          addTaskToWait(task)
        } else {
          this._dispatchTask(task, { ...options, token })
        }
      })

    // token !== undefined means that the semaphore is not full, so we can resolve the promise immediately.
    //const result = token !== undefined ? Promise.resolve(token) : new Promise(addWait);
    const result = isAsyncToken
      ? token.then((token: any) => newPromise(token))
      : newPromise(token)
    return result as Promise<BinarySemaphoreReleaserFunc>
  }

  /**
   * Releases the semaphore, incrementing available execution slots.
   *
   * If there are tasks in the waiting queue, the next task will be dispatched.
   * This method decrements `activeCount` and emits a `'release'` event.
   *
   * @param options - Release options.
   */
  release(options?: BinarySemaphoreReleaseOptions): void {
    this._activeCount--
    this.emitter.emit('release', options)
  }

  /**
   * Waits for all currently active operations to complete.
   *
   * Works by acquiring the semaphore to ensure all previous operations have released.
   * Use this before process termination to ensure no pending async tasks remain.
   *
   * @returns A Promise resolving to an array containing the acquired tokens.
   */
  drain(): Promise<any[]> {
    const a = [this.acquire()]
    return Promise.all(a)
  }

  /**
   * Aborts all waiting tasks.
   *
   * All Promises in the waiting queue will be rejected with an `AbortError`.
   *
   * @param reason - The reason for aborting.
   */
  abort(reason?: any): void {
    let p: SemaphoreTaskItem | undefined
    while ((p = this.waiting.shift(true))) {
      p.reject(new AbortError(reason))
      // this.unlock(p.token);
    }
  }

  /**
   * Gets the total number of active operations.
   *
   * Includes:
   * - Operations waiting in the queue to acquire the semaphore (`pendingCount`).
   * - Operations that have successfully acquired but not yet released.
   *
   * @returns The total number of active operations.
   */
  get activeCount(): number {
    return this._activeCount
  }

  /**
   * Gets the number of callers currently waiting in the queue.
   *
   * @returns The number of pending Promises.
   */
  get pendingCount(): number {
    return this.waiting.size
  }
}

/**
 * Counting Semaphore implementation.
 *
 * Extends the binary semaphore to allow a configurable maximum concurrency (`maxConcurrency`).
 * Supports an optional readiness check (`isReadyFn`).
 *
 * @example
 * ```ts
 * const semaphore = new Semaphore(5); // Allow 5 concurrent operations
 *
 * async function fetchData(id: number) {
 *   const release = await semaphore.acquire();
 *   try {
 *     console.log(`Fetching data ${id}, pending: ${semaphore.pendingCount}`);
 *     // ... async operation
 *   } finally {
 *     release();
 *   }
 * }
 * ```
 */
export class Semaphore extends BinarySemaphore {
  /** The maximum concurrency limit. */
  readonly maxConcurrency: number
  /** Queue of free tokens. */
  protected override free: Deque<any>
  /** Readiness check function. */
  private isReady?: SemaphoreIsReadyFuncType

  /**
   * Creates a new counting semaphore instance.
   *
   * @param maxConcurrency - The maximum concurrency, or a configuration object containing concurrency settings.
   * @param options - Additional configuration options.
   * @throws {Error} If no valid concurrency is specified.
   */
  constructor(
    maxConcurrency: number | SemaphoreOptions,
    options?: SemaphoreOptions
  ) {
    if (typeof maxConcurrency === 'number') {
      options = options || {}
      options.maxConcurrency = maxConcurrency
    } else {
      options = maxConcurrency
      if (typeof options.maxConcurrency !== 'number') {
        throw new Error('maxConcurrency must be set')
      }
      // maxConcurrency = options.maxConcurrency
    }
    super(options)
    this.maxConcurrency = options.maxConcurrency
    if (options.isReadyFn) this.isReady = options.isReadyFn
  }

  /**
   * Initializes the token pool, filling it to the maximum concurrency.
   * @param options - Configuration options.
   */
  override initFree(options: SemaphoreOptions) {
    const maxConcurrency = (options.maxConcurrency = Math.max(
      1,
      options.maxConcurrency!
    ))
    this.free = new Deque(maxConcurrency)
    for (let i = 0; i < maxConcurrency; i++) {
      this.free.push(this.initTokenFn())
    }
  }

  /**
   * Attempts to acquire a token, including the readiness check.
   *
   * If `isReadyFn` is defined, it will be called first. The acquisition only proceeds if it returns `true`.
   *
   * @param options - Acquire options.
   * @returns A token, a Promise (when the readiness check is async), or `undefined`.
   */
  override tryAcquire(
    options?: BinarySemaphoreAcquireOptions
  ): Promise<any | undefined> | any | undefined {
    let isReady = this.isReady as unknown as Promise<boolean>
    if (isReady && isAsync(isReady)) {
      const isPromise = isReady instanceof Promise
      if (!isPromise) {
        isReady = (isReady as any)() as Promise<boolean>
      }
      return isReady.then((ready: boolean) => {
        if (ready) {
          return this.lock(options)
        }
      })
    } else if (!isReady || (isReady as any)()) {
      return this.lock(options)
    }
  }

  /**
   * Returns a token to the free token pool.
   * @param token - The token to return.
   */
  override unlock(token?: any) {
    this.free.push(this.useDefaultTokens ? '1' : (token ?? this.initTokenFn()))
  }

  /**
   * Takes a token from the free token pool.
   * @param options - Acquire options.
   * @returns A token if the pool is not empty, otherwise `undefined`.
   */
  override lock(options?: BinarySemaphoreAcquireOptions) {
    return this.free.pop()
  }

  /**
   * Drains all concurrent slots, ensuring no other operations are running.
   *
   * Useful for clearing the concurrency environment before a critical operation.
   *
   * @returns A Promise resolving to an array of all acquired tokens.
   */
  override drain(): Promise<any[]> {
    const a = new Array(this.maxConcurrency)
    for (let i = 0; i < this.maxConcurrency; i++) {
      a[i] = this.acquire()
    }
    return Promise.all(a)
  }
}

/**
 * Creates a rate limiter function.
 *
 * When the call frequency exceeds the configured `rps` (requests per second), the function
 * blocks the caller via a Promise, resolving once the rate is back within the limit.
 *
 * @param rps - The rate limit. Number of requests allowed per time window.
 * @param options - Configuration options.
 * @param options.timeUnit - Time window in milliseconds. Defaults to 1000ms.
 * @param options.uniformDistribution - Whether to enforce uniform distribution.
 *   - `false` (default): Allows bursting all quota at the start of the time window, then pauses until the window ends.
 *   - `true`: Spreads the quota evenly across the time window (e.g., 5 rps allows one request every 200ms).
 *     Recommended for sustained high-throughput scenarios (like reading files) to avoid burst spikes.
 * @returns An async rate-limited function. Call it to respect the rate limit.
 *
 * @example
 * ```ts
 * const lim = RateLimit(5); // Limit to 5 requests/second
 *
 * async function processItems(items: string[]) {
 *   for (const item of items) {
 *     await lim(); // May block here
 *     await handle(item);
 *   }
 * }
 * ```
 */
export function RateLimit(
  rps: number,
  {
    timeUnit = 1000,
    uniformDistribution = false,
  }: {
    timeUnit?: number
    uniformDistribution?: boolean
  } = {}
) {
  const sema = new Semaphore(uniformDistribution ? 1 : rps)
  const delay = uniformDistribution ? timeUnit / rps : timeUnit

  return async function rl() {
    await sema.acquire()
    setTimeout(() => sema.release(), delay)
  }
}
