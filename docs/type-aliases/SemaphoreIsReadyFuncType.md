[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / SemaphoreIsReadyFuncType

# Type Alias: SemaphoreIsReadyFuncType

> **SemaphoreIsReadyFuncType** = () => `Promise`\<`boolean`\> \| `boolean`

Defined in: [src/async-semaphore.ts:19](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L19)

Type definition for a readiness check function.
Can be a synchronous or asynchronous function. Returns `true` when the semaphore is ready to accept new requests.

## Returns

`Promise`\<`boolean`\> \| `boolean`
