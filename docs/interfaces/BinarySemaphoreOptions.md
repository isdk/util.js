[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / BinarySemaphoreOptions

# Interface: BinarySemaphoreOptions

Defined in: [src/async-semaphore.ts:41](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L41)

Configuration options for a binary semaphore.

## Extended by

- [`SemaphoreOptions`](SemaphoreOptions.md)

## Properties

### capacity?

> `optional` **capacity?**: `number`

Defined in: [src/async-semaphore.ts:66](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L66)

Initial pre-allocated capacity for the internal waiting queue.
Useful in high-performance scenarios where the expected concurrency is known in advance,
reducing dynamic resizing overhead.

***

### initFn?

> `optional` **initFn?**: () => `any`

Defined in: [src/async-semaphore.ts:47](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L47)

Token initialization function.
Called when the semaphore is released and there are no waiting tasks and no token is provided.
Defaults to `() => '1'`.

#### Returns

`any`

***

### pauseFn?

> `optional` **pauseFn?**: () => `void`

Defined in: [src/async-semaphore.ts:54](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L54)

Optional pause callback.
Called when the waiting queue starts to accumulate (the first task enters the queue).
Used to notify the upstream to stop sending data, preventing excessive pending Promises
that could lead to memory pressure.

#### Returns

`void`

***

### resumeFn?

> `optional` **resumeFn?**: () => `void`

Defined in: [src/async-semaphore.ts:60](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L60)

Optional resume callback.
Called when the semaphore has available slots and `pauseFn` was previously invoked.
Must be provided together with `pauseFn`.

#### Returns

`void`
