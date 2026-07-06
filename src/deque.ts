function arrayMove(
  src: any[],
  srcIndex: number,
  dst: any[],
  dstIndex: number,
  len: number
) {
  for (let j = 0; j < len; ++j) {
    dst[j + dstIndex] = src[j + srcIndex]
    src[j + srcIndex] = undefined
  }
}

function pow2AtLeast(n: number) {
  n = n >>> 0
  n = n - 1
  n = n | (n >> 1)
  n = n | (n >> 2)
  n = n | (n >> 4)
  n = n | (n >> 8)
  n = n | (n >> 16)
  return n + 1
}

function getCapacity(capacity: number = 0) {
  return pow2AtLeast(Math.min(Math.max(16, capacity), 1073741824))
}

/**
 * A double-ended queue (deque) implementation using a circular buffer.
 *
 * Supports adding and removing elements from both ends with O(1) time complexity.
 * Uses a power-of-2 circular buffer internally for efficient wrap-around operations.
 *
 * Based on https://github.com/petkaantonov/deque (MIT License).
 *
 * @typeParam T - The type of elements stored in the deque.
 *
 * @example
 * ```ts
 * const deque = new Deque<number>([1, 2, 3]);
 * deque.push(4);
 * console.log(deque.shift()); // 1
 * console.log(deque.pop());    // 4
 * console.log(deque.size);     // 2
 * ```
 */
export class Deque<T = any> extends Array<T> {
  private _capacity: number
  private _length: number
  private _front: number
  private _disableAutoResize?: boolean

  /**
   * Creates a new Deque instance.
   *
   * @param capacity - Initial capacity (a power of 2 will be computed from this), or an array of initial elements.
   *                   Defaults to 16 if not provided.
   * @param disableAutoResize - When `true`, disables automatic resizing when the deque exceeds capacity.
   *                            Use with caution — exceeding capacity without auto-resize will silently drop elements.
   *
   * @example
   * ```ts
   * // Empty deque with default capacity
   * const empty = new Deque<number>();
   *
   * // Deque initialized with elements
   * const withItems = new Deque([1, 2, 3]);
   *
   * // Deque with custom capacity, no auto-resize
   * const fixed = new Deque<number>(64, true);
   * ```
   */
  constructor(capacity?: number | T[], disableAutoResize?: boolean) {
    if (Array.isArray(capacity)) {
      super(...capacity)
      this._length = capacity.length
      capacity = undefined
    } else {
      super()
      this._length = 0
    }

    this._capacity = getCapacity(capacity)
    this._front = 0
    this._disableAutoResize = disableAutoResize
  }

  /**
   * Adds an element to the back of the deque.
   *
   * @param item - The element to add.
   * @returns The index at which the element was stored in the underlying buffer.
   *
   * @example
   * ```ts
   * const deque = new Deque<number>();
   * deque.push(10);
   * deque.push(20);
   * console.log(deque.size); // 2
   * ```
   */
  push(item: T): number {
    let length = this._length

    this.checkCapacity(length + 1)
    const i = (this._front + length) & (this._capacity - 1)
    this[i] = item
    if (++length <= this._capacity) {
      this._length = length
    }

    return i
  }

  /**
   * Adds an element to the front of the deque.
   *
   * @param item - The element to add.
   * @returns The index at which the element was stored in the underlying buffer.
   *
   * @example
   * ```ts
   * const deque = new Deque<number>();
   * deque.unshift(10);
   * deque.unshift(20);
   * console.log(deque.shift()); // 20 (last unshifted)
   * ```
   */
  unshift(item: T): number {
    let length = this._length
    this.checkCapacity(++length)
    const capacity = this._capacity
    const i = (((this._front - 1) & (capacity - 1)) ^ capacity) - capacity
    this[i] = item
    this._front = i
    if (length <= this._capacity) {
      this._length = length
    }
    return i
  }

  /**
   * Removes and returns the element at the back of the deque.
   *
   * @param skipNull When `true`, skips trailing `null`/`undefined` values until a valid element is found or all elements are processed.
   * @returns The removed element, or `undefined` if the deque is empty or all elements are skipped.
   *
   * @example
   * // Normal pop without skipping
   * const deque = new Deque([1, 2, 3]);
   * deque.pop(); // 3
   *
   * @example
   * // Skipping null values
   * const nullDeque = new Deque([null, 4, null]);
   * nullDeque.pop(true); // 4
   * nullDeque.pop(true); // undefined (skipped remaining nulls)
   *
   * @example
   * // Mixed elements with skip
   * const mixedDeque = new Deque([5, null, 6, null]);
   * mixedDeque.pop(true); // 6
   * mixedDeque.pop(false); // null (explicitly not skipping)
   */
  pop(skipNull?: boolean): T | undefined {
    let length = this._length
    if (length === 0) {
      return undefined
    }
    let i = (this._front + length - 1) & (this._capacity - 1)
    let ret = this[i]
    while (--length > 0 && skipNull && ret == null) {
      i--
      ret = this[i]
    }
    ;(this as any)[i] = undefined
    this._length = length

    return ret
  }

  /**
   * Removes and returns the element at the front of the deque.
   *
   * @param skipNull When `true`, skips leading `null`/`undefined` values until a valid element is found or all elements are processed.
   * @returns The removed element, or `undefined` if the deque is empty or all elements are skipped.
   *
   * @example
   * // Normal shift without skipping
   * const deque = new Deque([1, 2, 3]);
   * deque.shift(); // 1
   *
   * @example
   * // Skipping null values
   * const nullDeque = new Deque([null, 4, null]);
   * nullDeque.shift(true); // 4
   * nullDeque.shift(true); // undefined (skipped remaining nulls)
   *
   * @example
   * // Mixed elements with skip
   * const mixedDeque = new Deque([null, 5, null, 6]);
   * mixedDeque.shift(true); // 5
   * mixedDeque.shift(false); // null (explicitly not skipping)
   */
  shift(skipNull?: boolean): T | undefined {
    let length = this._length
    if (length === 0) {
      return undefined
    }
    let front = this._front
    let ret = this[front]
    while (--length > 0 && skipNull && ret == null) {
      front = (front + 1) & (this._capacity - 1)
      ret = this[front]
    }
    ;(this as any)[front] = undefined
    this._front = (front + 1) & (this._capacity - 1)
    this._length = length

    return ret
  }

  /**
   * Gets the number of elements in the deque.
   *
   * @returns The current count of elements in the deque.
   *
   * @example
   * const deque = new Deque([1, 2, 3]);
   * console.log(deque.size); // 3
   *
   * @important
   * Do NOT use the native `Array.length` property. The Deque implementation uses a circular buffer with capacity management, so the native `length` reflects the underlying array capacity, not the actual element count. Always use `size` to get the correct element count.
   */
  get size(): number {
    return this._length
  }

  /**
   * Retrieves an element by its logical index in the deque.
   *
   * @param index - The logical index. 0 represents the front element.
   *                Supports negative indexing (-1 is the back element).
   * @returns The element at the specified index, or `undefined` if out of bounds.
   *
   * @example
   * ```ts
   * const deque = new Deque([10, 20, 30]);
   * console.log(deque.get(0));  // 10
   * console.log(deque.get(-1)); // 30
   * console.log(deque.get(5));  // undefined
   * ```
   */
  get(index: number): T | undefined {
    let result: T | undefined
    if (index === (index | 0)) {
      // is a integer?
      const len = this._length
      if (index < 0) {
        index = index + len
      }
      if (index >= 0 && index < len) {
        result = this[(this._front + index) & (this._capacity - 1)]
      }
    }
    return result
  }

  /**
   * Returns the element at the back of the deque without removing it.
   *
   * @returns The back element, or `undefined` if the deque is empty.
   *
   * @example
   * ```ts
   * const deque = new Deque([1, 2, 3]);
   * console.log(deque.peekBack()); // 3
   * ```
   */
  peekBack() {
    const length = this._length
    if (length === 0) {
      return undefined
    }
    const index = (this._front + length - 1) & (this._capacity - 1)
    return this[index]
  }

  /**
   * Returns the element at the front of the deque without removing it.
   *
   * @returns The front element, or `undefined` if the deque is empty.
   *
   * @example
   * ```ts
   * const deque = new Deque([1, 2, 3]);
   * console.log(deque.peekFront()); // 1
   * ```
   */
  peekFront() {
    if (this._length === 0) {
      return undefined
    }
    return this[this._front]
  }

  /**
   * Removes all elements from the deque.
   *
   * After calling `clear()`, the deque is empty (`size === 0`) and the internal buffer
   * is zeroed out to allow garbage collection of the previously stored elements.
   *
   * @example
   * ```ts
   * const deque = new Deque([1, 2, 3]);
   * deque.clear();
   * console.log(deque.isEmpty()); // true
   * ```
   */
  clear() {
    const len = this._length
    const front = this._front
    const capacity = this._capacity
    for (let ix = 0; ix < len; ++ix) {
      this[(front + ix) & (capacity - 1)] = undefined as any
    }
    this._length = 0
    this._front = 0
  }

  /**
   * Checks whether the deque has no elements.
   *
   * @returns `true` if the deque is empty, `false` otherwise.
   *
   * @example
   * ```ts
   * const deque = new Deque<number>();
   * console.log(deque.isEmpty()); // true
   * deque.push(1);
   * console.log(deque.isEmpty()); // false
   * ```
   */
  isEmpty() {
    return this._length === 0
  }

  /**
   * Removes the element at the specified index.
   * @param index Logical index position (0 represents the front, length-1 represents the back)
   * @returns The removed element
   */
  removeAt(index: number): T | undefined {
    const length = this._length
    if (index < 0 || index >= length) return undefined

    const front = this._front
    const capacity = this._capacity - 1

    // Calculate the actual physical position
    const actualIndex = (front + index) & capacity
    const removed = this[actualIndex]

    // Decide the moving direction based on the deletion position
    if (index < length / 2) {
      // Closer to the front, move the front segment
      this.copyWithin((front + 1) & capacity, front, (front + index) & capacity)
      ;(this as any)[front] = undefined // Clear the original front
      this._front = (front + 1) & capacity
    } else {
      // Closer to the back, move the rear segment
      this.copyWithin(
        actualIndex,
        (actualIndex + 1) & capacity,
        (front + length) & capacity
      )
      const lastPos = (front + length - 1) & capacity
      ;(this as any)[lastPos] = undefined // Clear the original back
    }

    this._length = length - 1
    return removed
  }

  private checkCapacity(size: number) {
    if (this._capacity < size && !this._disableAutoResize) {
      this.resizeTo(getCapacity(this._capacity * 1.5 + 16))
    }
  }

  private resizeTo(capacity: number) {
    const oldCapacity = this._capacity
    this._capacity = capacity
    const front = this._front
    const length = this._length
    if (front + length > oldCapacity) {
      const moveItemsCount = (front + length) & (oldCapacity - 1)
      arrayMove(this, 0, this, oldCapacity, moveItemsCount)
    }
  }
}
