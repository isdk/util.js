[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / IntSet

# Class: IntSet

Defined in: [src/intset.ts:23](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/intset.ts#L23)

Represents a set of non-negative integers using a bit field.

Each bit in the internal bit field represents an integer starting from 0:
bit 0 represents integer 0, bit 1 represents integer 1, and so on.
This provides extremely compact storage and O(1) add/has/delete operations.

## Example

```ts
const set = new IntSet();
set.add(0).add(2).add(5);
console.log(set.has(2)); // true
console.log(set.has(3)); // false
set.delete(2);
console.log(set.has(2)); // false
```

## Constructors

### Constructor

> **new IntSet**(`bitField?`): `IntSet`

Defined in: [src/intset.ts:81](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/intset.ts#L81)

Creates a new IntSet instance.

#### Parameters

##### bitField?

`number` = `0`

Initial bit field value. Defaults to 0 (empty set).

#### Returns

`IntSet`

## Methods

### add()

> **add**(`flag`): `IntSet`

Defined in: [src/intset.ts:89](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/intset.ts#L89)

Adds an element to the set.

#### Parameters

##### flag

`number`

The flag value representing the bit position to set.
             Note: the flag value 0 represents the 0th bit, and so on.

#### Returns

`IntSet`

***

### clear()

> **clear**(): `IntSet`

Defined in: [src/intset.ts:117](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/intset.ts#L117)

Clears all elements from the set.

#### Returns

`IntSet`

***

### delete()

> **delete**(`flag`): `IntSet`

Defined in: [src/intset.ts:99](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/intset.ts#L99)

Removes an element from the set.

#### Parameters

##### flag

`number`

The flag value representing the bit position to set. 0 represents the 0th bit

#### Returns

`IntSet`

***

### has()

> **has**(`flag`): `boolean`

Defined in: [src/intset.ts:110](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/intset.ts#L110)

Determines whether an element is in the set.

#### Parameters

##### flag

`number`

The flag value representing the bit position to set. 0 represents the 0th bit

#### Returns

`boolean`

true if the element is in the set; otherwise, false.

***

### toJSON()

> **toJSON**(): `number`

Defined in: [src/intset.ts:142](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/intset.ts#L142)

Returns the bit field value for JSON serialization.

#### Returns

`number`

The internal bit field number.

***

### toString()

> **toString**(): `string`

Defined in: [src/intset.ts:134](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/intset.ts#L134)

Returns the string representation of the bit field.

#### Returns

`string`

The bit field value as a decimal string.

***

### valueOf()

> **valueOf**(): `number`

Defined in: [src/intset.ts:126](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/intset.ts#L126)

Returns the raw bit field value.

#### Returns

`number`

The internal bit field number.

***

### add()

> `static` **add**(`bitField`, `flag`): `number`

Defined in: [src/intset.ts:55](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/intset.ts#L55)

Adds a flag to the given bit field and returns the new bit field.

#### Parameters

##### bitField

`number`

The original bit field.

##### flag

`number`

The flag value representing the bit position to set.

#### Returns

`number`

The new bit field with the flag set.

#### Example

```ts
const bits = IntSet.add(0, 3);
console.log(bits.toString(2)); // '1000' (bit 3 set)
```

***

### delete()

> `static` **delete**(`bitField`, `flag`): `number`

Defined in: [src/intset.ts:73](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/intset.ts#L73)

Removes a flag from the given bit field and returns the new bit field.

#### Parameters

##### bitField

`number`

The original bit field.

##### flag

`number`

The flag value representing the bit position to clear.

#### Returns

`number`

The new bit field with the flag cleared.

#### Example

```ts
const bits = 0b10101;
const cleared = IntSet.delete(bits, 2);
console.log(cleared.toString(2)); // '10001' (bit 2 cleared)
```

***

### has()

> `static` **has**(`bitField`, `flag`): `boolean`

Defined in: [src/intset.ts:38](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/intset.ts#L38)

Checks whether a specific flag is set in the given bit field.

#### Parameters

##### bitField

`number`

The bit field to check.

##### flag

`number`

The flag value representing the bit position (0 = bit 0, 1 = bit 1, etc.).

#### Returns

`boolean`

`true` if the flag is set, `false` otherwise.

#### Example

```ts
const bits = 0b10101; // flags 0, 2, 4 are set
console.log(IntSet.has(bits, 2)); // true
console.log(IntSet.has(bits, 3)); // false
```
