[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / BinarySemaphoreReleaseOptions

# Interface: BinarySemaphoreReleaseOptions

Defined in: [src/async-semaphore.ts:88](https://github.com/isdk/util.js/blob/475c9b7c0fd3021ad878f0cd90721b4d517b8ba5/src/async-semaphore.ts#L88)

Options for releasing the semaphore.

## Extended by

- [`BinarySemaphoreReleaserFunc`](BinarySemaphoreReleaserFunc.md)

## Indexable

> \[`n`: `string`\]: `any`

Allows extending with additional custom options.

## Properties

### token?

> `optional` **token?**: `any`

Defined in: [src/async-semaphore.ts:93](https://github.com/isdk/util.js/blob/475c9b7c0fd3021ad878f0cd90721b4d517b8ba5/src/async-semaphore.ts#L93)

Optional token to return. If a custom `initFn` is used, the corresponding token should
be provided when releasing.
