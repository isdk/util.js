[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / SemaphoreIsReadyFuncType

# Type Alias: SemaphoreIsReadyFuncType

> **SemaphoreIsReadyFuncType** = () => `Promise`\<`boolean`\> \| `boolean`

Defined in: [src/async-semaphore.ts:19](https://github.com/isdk/util.js/blob/475c9b7c0fd3021ad878f0cd90721b4d517b8ba5/src/async-semaphore.ts#L19)

Type definition for a readiness check function.
Can be a synchronous or asynchronous function. Returns `true` when the semaphore is ready to accept new requests.

## Returns

`Promise`\<`boolean`\> \| `boolean`
