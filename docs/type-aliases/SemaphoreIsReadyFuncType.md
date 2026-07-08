[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / SemaphoreIsReadyFuncType

# Type Alias: SemaphoreIsReadyFuncType

> **SemaphoreIsReadyFuncType** = () => `Promise`\<`boolean`\> \| `boolean`

Defined in: [src/async-semaphore.ts:19](https://github.com/isdk/util.js/blob/1f53f4ae2e17d0b482cc650ed2bcec0d3ccc20cb/src/async-semaphore.ts#L19)

Type definition for a readiness check function.
Can be a synchronous or asynchronous function. Returns `true` when the semaphore is ready to accept new requests.

## Returns

`Promise`\<`boolean`\> \| `boolean`
