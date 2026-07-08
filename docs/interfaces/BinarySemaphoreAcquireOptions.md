[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / BinarySemaphoreAcquireOptions

# Interface: BinarySemaphoreAcquireOptions

Defined in: [src/async-semaphore.ts:72](https://github.com/isdk/util.js/blob/1f53f4ae2e17d0b482cc650ed2bcec0d3ccc20cb/src/async-semaphore.ts#L72)

Options for acquiring the semaphore.

## Extended by

- [`SemaphoreTaskItem`](SemaphoreTaskItem.md)

## Indexable

> \[`n`: `string`\]: `any`

Allows extending with additional custom options.

## Properties

### signal?

> `optional` **signal?**: `AbortSignal`

Defined in: [src/async-semaphore.ts:78](https://github.com/isdk/util.js/blob/1f53f4ae2e17d0b482cc650ed2bcec0d3ccc20cb/src/async-semaphore.ts#L78)

Optional `AbortSignal` to cancel the acquire operation.
If the signal is aborted before a token is acquired, the returned Promise will be rejected
with an `AbortError`.
