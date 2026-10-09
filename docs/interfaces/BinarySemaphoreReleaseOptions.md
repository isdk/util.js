[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / BinarySemaphoreReleaseOptions

# Interface: BinarySemaphoreReleaseOptions

Defined in: [src/async-semaphore.ts:88](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L88)

Options for releasing the semaphore.

## Extended by

- [`BinarySemaphoreReleaserFunc`](BinarySemaphoreReleaserFunc.md)

## Indexable

> \[`n`: `string`\]: `any`

Allows extending with additional custom options.

## Properties

### token?

> `optional` **token?**: `any`

Defined in: [src/async-semaphore.ts:93](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L93)

Optional token to return. If a custom `initFn` is used, the corresponding token should
be provided when releasing.
