[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / BinarySemaphoreReleaseOptions

# Interface: BinarySemaphoreReleaseOptions

Defined in: [src/async-semaphore.ts:88](https://github.com/isdk/util.js/blob/1f53f4ae2e17d0b482cc650ed2bcec0d3ccc20cb/src/async-semaphore.ts#L88)

Options for releasing the semaphore.

## Extended by

- [`BinarySemaphoreReleaserFunc`](BinarySemaphoreReleaserFunc.md)

## Indexable

> \[`n`: `string`\]: `any`

Allows extending with additional custom options.

## Properties

### token?

> `optional` **token?**: `any`

Defined in: [src/async-semaphore.ts:93](https://github.com/isdk/util.js/blob/1f53f4ae2e17d0b482cc650ed2bcec0d3ccc20cb/src/async-semaphore.ts#L93)

Optional token to return. If a custom `initFn` is used, the corresponding token should
be provided when releasing.
