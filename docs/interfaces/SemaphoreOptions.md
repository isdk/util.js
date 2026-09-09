[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / SemaphoreOptions

# Interface: SemaphoreOptions

Defined in: [src/async-semaphore.ts:114](https://github.com/isdk/util.js/blob/475c9b7c0fd3021ad878f0cd90721b4d517b8ba5/src/async-semaphore.ts#L114)

Configuration options for a counting semaphore, extending binary semaphore options.

## Extends

- [`BinarySemaphoreOptions`](BinarySemaphoreOptions.md)

## Properties

### capacity?

> `optional` **capacity?**: `number`

Defined in: [src/async-semaphore.ts:66](https://github.com/isdk/util.js/blob/475c9b7c0fd3021ad878f0cd90721b4d517b8ba5/src/async-semaphore.ts#L66)

Initial pre-allocated capacity for the internal waiting queue.
Useful in high-performance scenarios where the expected concurrency is known in advance,
reducing dynamic resizing overhead.

#### Inherited from

[`BinarySemaphoreOptions`](BinarySemaphoreOptions.md).[`capacity`](BinarySemaphoreOptions.md#capacity)

***

### initFn?

> `optional` **initFn?**: () => `any`

Defined in: [src/async-semaphore.ts:47](https://github.com/isdk/util.js/blob/475c9b7c0fd3021ad878f0cd90721b4d517b8ba5/src/async-semaphore.ts#L47)

Token initialization function.
Called when the semaphore is released and there are no waiting tasks and no token is provided.
Defaults to `() => '1'`.

#### Returns

`any`

#### Inherited from

[`BinarySemaphoreOptions`](BinarySemaphoreOptions.md).[`initFn`](BinarySemaphoreOptions.md#initfn)

***

### isReadyFn?

> `optional` **isReadyFn?**: [`SemaphoreIsReadyFuncType`](../type-aliases/SemaphoreIsReadyFuncType.md)

Defined in: [src/async-semaphore.ts:125](https://github.com/isdk/util.js/blob/475c9b7c0fd3021ad878f0cd90721b4d517b8ba5/src/async-semaphore.ts#L125)

Optional readiness check function.
Called before attempting to acquire a token. If it returns `false` (or a Promise that resolves to `false`),
the acquisition will not proceed immediately.

***

### maxConcurrency?

> `optional` **maxConcurrency?**: `number`

Defined in: [src/async-semaphore.ts:119](https://github.com/isdk/util.js/blob/475c9b7c0fd3021ad878f0cd90721b4d517b8ba5/src/async-semaphore.ts#L119)

The maximum number of concurrent acquisitions allowed.
Specifies how many callers can acquire the semaphore simultaneously.

***

### pauseFn?

> `optional` **pauseFn?**: () => `void`

Defined in: [src/async-semaphore.ts:54](https://github.com/isdk/util.js/blob/475c9b7c0fd3021ad878f0cd90721b4d517b8ba5/src/async-semaphore.ts#L54)

Optional pause callback.
Called when the waiting queue starts to accumulate (the first task enters the queue).
Used to notify the upstream to stop sending data, preventing excessive pending Promises
that could lead to memory pressure.

#### Returns

`void`

#### Inherited from

[`BinarySemaphoreOptions`](BinarySemaphoreOptions.md).[`pauseFn`](BinarySemaphoreOptions.md#pausefn)

***

### resumeFn?

> `optional` **resumeFn?**: () => `void`

Defined in: [src/async-semaphore.ts:60](https://github.com/isdk/util.js/blob/475c9b7c0fd3021ad878f0cd90721b4d517b8ba5/src/async-semaphore.ts#L60)

Optional resume callback.
Called when the semaphore has available slots and `pauseFn` was previously invoked.
Must be provided together with `pauseFn`.

#### Returns

`void`

#### Inherited from

[`BinarySemaphoreOptions`](BinarySemaphoreOptions.md).[`resumeFn`](BinarySemaphoreOptions.md#resumefn)
