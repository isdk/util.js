/**
 * Represents a set of integers using a bit field.
 * Each bit in the bit field represents an integer starting from 0,
 * where the flag value 0 represents the 0th bit, 1 represents the 1st bit, and so on.
 */
/**
 * Represents a set of non-negative integers using a bit field.
 *
 * Each bit in the internal bit field represents an integer starting from 0:
 * bit 0 represents integer 0, bit 1 represents integer 1, and so on.
 * This provides extremely compact storage and O(1) add/has/delete operations.
 *
 * @example
 * ```ts
 * const set = new IntSet();
 * set.add(0).add(2).add(5);
 * console.log(set.has(2)); // true
 * console.log(set.has(3)); // false
 * set.delete(2);
 * console.log(set.has(2)); // false
 * ```
 */
export class IntSet {
  /**
   * Checks whether a specific flag is set in the given bit field.
   *
   * @param bitField - The bit field to check.
   * @param flag - The flag value representing the bit position (0 = bit 0, 1 = bit 1, etc.).
   * @returns `true` if the flag is set, `false` otherwise.
   *
   * @example
   * ```ts
   * const bits = 0b10101; // flags 0, 2, 4 are set
   * console.log(IntSet.has(bits, 2)); // true
   * console.log(IntSet.has(bits, 3)); // false
   * ```
   */
  static has(bitField: number, flag: number) {
    return (bitField & (1 << flag)) !== 0
  }

  /**
   * Adds a flag to the given bit field and returns the new bit field.
   *
   * @param bitField - The original bit field.
   * @param flag - The flag value representing the bit position to set.
   * @returns The new bit field with the flag set.
   *
   * @example
   * ```ts
   * const bits = IntSet.add(0, 3);
   * console.log(bits.toString(2)); // '1000' (bit 3 set)
   * ```
   */
  static add(bitField: number, flag: number) {
    return bitField | (1 << flag)
  }

  /**
   * Removes a flag from the given bit field and returns the new bit field.
   *
   * @param bitField - The original bit field.
   * @param flag - The flag value representing the bit position to clear.
   * @returns The new bit field with the flag cleared.
   *
   * @example
   * ```ts
   * const bits = 0b10101;
   * const cleared = IntSet.delete(bits, 2);
   * console.log(cleared.toString(2)); // '10001' (bit 2 cleared)
   * ```
   */
  static delete(bitField: number, flag: number) {
    return bitField & ~(1 << flag)
  }

  /**
   * Creates a new IntSet instance.
   * @param bitField - Initial bit field value. Defaults to 0 (empty set).
   */
  constructor(private bitField: number = 0) {}

  /**
   * Adds an element to the set.
   *
   * @param flag - The flag value representing the bit position to set.
   *              Note: the flag value 0 represents the 0th bit, and so on.
   */
  add(flag: number) {
    this.bitField |= 1 << flag
    return this
  }

  /**
   * Removes an element from the set.
   *
   * @param flag - The flag value representing the bit position to set. 0 represents the 0th bit
   */
  delete(flag: number) {
    this.bitField &= ~(1 << flag)
    return this
  }

  /**
   * Determines whether an element is in the set.
   *
   * @param flag - The flag value representing the bit position to set. 0 represents the 0th bit
   * @returns true if the element is in the set; otherwise, false.
   */
  has(flag: number): boolean {
    return IntSet.has(this.bitField, flag)
  }

  /**
   * Clears all elements from the set.
   */
  clear() {
    this.bitField = 0
    return this
  }

  /**
   * Returns the raw bit field value.
   * @returns The internal bit field number.
   */
  valueOf() {
    return this.bitField
  }

  /**
   * Returns the string representation of the bit field.
   * @returns The bit field value as a decimal string.
   */
  toString() {
    return this.bitField.toString()
  }

  /**
   * Returns the bit field value for JSON serialization.
   * @returns The internal bit field number.
   */
  toJSON() {
    return this.bitField
  }
}
