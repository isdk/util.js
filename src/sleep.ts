/**
 * Suspends execution for a specified number of milliseconds
 * @param ms - The number of milliseconds to pause execution
 * @example
 * ```ts
 * await sleep(500); // Pause for half a second
 * ```
 * @remarks
 * This implementation uses `setTimeout` under the hood and is more precise
 * for longer durations than `setImmediate`-based approaches
 */
export async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Yields execution control to the event loop, allowing pending I/O operations
 * and scheduled tasks to run before continuing.
 *
 * @remarks
 * This method creates a microtask checkpoint using `setImmediate` (Node.js)
 * or `setTimeout(fn, 0)` (browser fallback), which helps:
 * - Interleave CPU-intensive work with I/O events
 * - Prevent event loop blocking
 * - Maintain application responsiveness
 *
 * Particularly useful for breaking up long synchronous operations.
 */
export async function yieldExec(): Promise<void> {
  return new Promise<void>((resolve) => {
    if (typeof setImmediate === 'function') {
      setImmediate(resolve)
    } else {
      setTimeout(resolve, 0)
    }
  })
}
