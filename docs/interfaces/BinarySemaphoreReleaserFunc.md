[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / BinarySemaphoreReleaserFunc

# Interface: BinarySemaphoreReleaserFunc()

Defined in: [src/async-semaphore.ts:104](https://github.com/isdk/util.js/blob/475c9b7c0fd3021ad878f0cd90721b4d517b8ba5/src/async-semaphore.ts#L104)

Interface for a semaphore release function.
It is itself a callable function and also carries release options as properties.

## Extends

- [`BinarySemaphoreReleaseOptions`](BinarySemaphoreReleaseOptions.md)

> **BinarySemaphoreReleaserFunc**(): `void`

Defined in: [src/async-semaphore.ts:108](https://github.com/isdk/util.js/blob/475c9b7c0fd3021ad878f0cd90721b4d517b8ba5/src/async-semaphore.ts#L108)

Call this function to release the semaphore.

## Returns

`void`

## Indexable

> \[`n`: `string`\]: `any`

Allows extending with additional custom options.

## Properties

### token?

> `optional` **token?**: `any`

Defined in: [src/async-semaphore.ts:93](https://github.com/isdk/util.js/blob/475c9b7c0fd3021ad878f0cd90721b4d517b8ba5/src/async-semaphore.ts#L93)

Optional token to return. If a custom `initFn` is used, the corresponding token should
be provided when releasing.

#### Inherited from

[`BinarySemaphoreReleaseOptions`](BinarySemaphoreReleaseOptions.md).[`token`](BinarySemaphoreReleaseOptions.md#token)
