[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / BinarySemaphoreAcquireOptions

# Interface: BinarySemaphoreAcquireOptions

Defined in: [src/async-semaphore.ts:72](https://github.com/isdk/util.js/blob/475c9b7c0fd3021ad878f0cd90721b4d517b8ba5/src/async-semaphore.ts#L72)

Options for acquiring the semaphore.

## Extended by

- [`SemaphoreTaskItem`](SemaphoreTaskItem.md)

## Indexable

> \[`n`: `string`\]: `any`

Allows extending with additional custom options.

## Properties

### signal?

> `optional` **signal?**: `AbortSignal`

Defined in: [src/async-semaphore.ts:78](https://github.com/isdk/util.js/blob/475c9b7c0fd3021ad878f0cd90721b4d517b8ba5/src/async-semaphore.ts#L78)

Optional `AbortSignal` to cancel the acquire operation.
If the signal is aborted before a token is acquired, the returned Promise will be rejected
with an `AbortError`.
