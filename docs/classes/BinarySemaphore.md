[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / BinarySemaphore

# Class: BinarySemaphore

Defined in: [src/async-semaphore.ts:168](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L168)

Binary Semaphore implementation.

A binary semaphore allows only one caller to acquire successfully at any time (similar to a mutex).
It provides acquire/release mechanisms and manages a waiting queue, with back-pressure support
via `pauseFn`/`resumeFn`.

## Example

```ts
const semaphore = new BinarySemaphore();

async function performTask(data: string) {
  const release = await semaphore.acquire();
  try {
    console.log('Processing:', data);
    // ... perform async work
  } finally {
    release();
  }
}
```

## Extended by

- [`Semaphore`](Semaphore.md)

## Constructors

### Constructor

> **new BinarySemaphore**(`options?`): `BinarySemaphore`

Defined in: [src/async-semaphore.ts:194](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L194)

Creates a new binary semaphore instance.

#### Parameters

##### options?

[`BinarySemaphoreOptions`](../interfaces/BinarySemaphoreOptions.md) = `{}`

Configuration options.

#### Returns

`BinarySemaphore`

#### Throws

If only one of `pauseFn` or `resumeFn` is provided (both must be set together).

## Properties

### \_activeCount

> `protected` **\_activeCount**: `number`

Defined in: [src/async-semaphore.ts:186](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L186)

The total count of active (acquired but not released) operations.

***

### emitter

> `protected` **emitter**: `EventEmitter`

Defined in: [src/async-semaphore.ts:174](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L174)

Internal event emitter for coordinating release and dispatch logic.

***

### free

> `protected` **free**: `any`

Defined in: [src/async-semaphore.ts:172](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L172)

The current free token. For a binary semaphore, only one token is held at a time.

***

### initTokenFn

> `protected` **initTokenFn**: (`token?`) => `void`

Defined in: [src/async-semaphore.ts:182](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L182)

Token initialization function.

#### Parameters

##### token?

`any`

#### Returns

`void`

***

### paused

> `protected` **paused**: `boolean`

Defined in: [src/async-semaphore.ts:184](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L184)

Whether the semaphore is currently paused.

***

### pauseFn?

> `protected` `optional` **pauseFn?**: () => `void`

Defined in: [src/async-semaphore.ts:178](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L178)

Pause callback invoked when the backlog accumulates.

#### Returns

`void`

***

### resumeFn?

> `protected` `optional` **resumeFn?**: () => `void`

Defined in: [src/async-semaphore.ts:180](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L180)

Resume callback invoked when capacity becomes available.

#### Returns

`void`

***

### useDefaultTokens

> `protected` **useDefaultTokens**: `boolean`

Defined in: [src/async-semaphore.ts:176](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L176)

Whether the default token initialization function is being used.

***

### waiting

> `readonly` **waiting**: [`Deque`](Deque.md)\<[`SemaphoreTaskItem`](../interfaces/SemaphoreTaskItem.md) \| `undefined`\>

Defined in: [src/async-semaphore.ts:170](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L170)

The queue of tasks waiting to acquire the semaphore.

## Accessors

### activeCount

#### Get Signature

> **get** **activeCount**(): `number`

Defined in: [src/async-semaphore.ts:443](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L443)

Gets the total number of active operations.

Includes:
- Operations waiting in the queue to acquire the semaphore (`pendingCount`).
- Operations that have successfully acquired but not yet released.

##### Returns

`number`

The total number of active operations.

***

### pendingCount

#### Get Signature

> **get** **pendingCount**(): `number`

Defined in: [src/async-semaphore.ts:452](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L452)

Gets the number of callers currently waiting in the queue.

##### Returns

`number`

The number of pending Promises.

## Methods

### \_dispatchTask()

> **\_dispatchTask**(`task`, `options?`): `void`

Defined in: [src/async-semaphore.ts:289](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L289)

**`Internal`**

Dispatches a token to a waiting task.

#### Parameters

##### task

[`SemaphoreTaskItem`](../interfaces/SemaphoreTaskItem.md)

The waiting task item.

##### options?

[`BinarySemaphoreReleaseOptions`](../interfaces/BinarySemaphoreReleaseOptions.md)

Options passed during release.

#### Returns

`void`

***

### \_newReleaser()

> **\_newReleaser**(`options?`): [`BinarySemaphoreReleaserFunc`](../interfaces/BinarySemaphoreReleaserFunc.md)

Defined in: [src/async-semaphore.ts:267](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L267)

**`Internal`**

Creates a new release function.
Ensures the release logic is only executed once and carries the relevant release options.

#### Parameters

##### options?

[`BinarySemaphoreReleaseOptions`](../interfaces/BinarySemaphoreReleaseOptions.md)

Release options.

#### Returns

[`BinarySemaphoreReleaserFunc`](../interfaces/BinarySemaphoreReleaserFunc.md)

A callable release function.

***

### abort()

> **abort**(`reason?`): `void`

Defined in: [src/async-semaphore.ts:426](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L426)

Aborts all waiting tasks.

All Promises in the waiting queue will be rejected with an `AbortError`.

#### Parameters

##### reason?

`any`

The reason for aborting.

#### Returns

`void`

***

### acquire()

> **acquire**(`options?`): `Promise`\<[`BinarySemaphoreReleaserFunc`](../interfaces/BinarySemaphoreReleaserFunc.md)\>

Defined in: [src/async-semaphore.ts:348](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L348)

Acquires the semaphore.

If the semaphore is currently available, the promise resolves immediately.
Otherwise, the caller is added to the waiting queue until a token is released.

Flow:
1. Increments the active count.
2. Attempts immediate token acquisition via `tryAcquire`.
3. If `tryAcquire` returns an async result (detected by `isAsync`), waits for it to resolve.
4. If no token is obtained, pushes the task into the `waiting` queue and handles optional `AbortSignal`.
5. If this is the first task in the queue and `pauseFn` is defined, triggers the pause callback.

#### Parameters

##### options?

[`BinarySemaphoreAcquireOptions`](../interfaces/BinarySemaphoreAcquireOptions.md)

Acquire options, may include `signal` for cancellation.

#### Returns

`Promise`\<[`BinarySemaphoreReleaserFunc`](../interfaces/BinarySemaphoreReleaserFunc.md)\>

A Promise that resolves to a release function (`BinarySemaphoreReleaserFunc`).

***

### drain()

> **drain**(): `Promise`\<`any`[]\>

Defined in: [src/async-semaphore.ts:414](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L414)

Waits for all currently active operations to complete.

Works by acquiring the semaphore to ensure all previous operations have released.
Use this before process termination to ensure no pending async tasks remain.

#### Returns

`Promise`\<`any`[]\>

A Promise resolving to an array containing the acquired tokens.

***

### init()

> **init**(`options`): `void`

Defined in: [src/async-semaphore.ts:253](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L253)

Initializes event listeners. Called in the constructor.

#### Parameters

##### options

[`BinarySemaphoreOptions`](../interfaces/BinarySemaphoreOptions.md)

Configuration options.

#### Returns

`void`

***

### initFree()

> **initFree**(`options?`): `void`

Defined in: [src/async-semaphore.ts:222](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L222)

Initializes the free token. Called in the constructor.

#### Parameters

##### options?

[`BinarySemaphoreOptions`](../interfaces/BinarySemaphoreOptions.md)

Configuration options.

#### Returns

`void`

***

### lock()

> **lock**(`options?`): `any`

Defined in: [src/async-semaphore.ts:303](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L303)

Locks the semaphore by attempting to extract a token from the free pool.

#### Parameters

##### options?

[`BinarySemaphoreAcquireOptions`](../interfaces/BinarySemaphoreAcquireOptions.md)

Acquire options.

#### Returns

`any`

The token if available, otherwise `undefined`.

***

### onReleased()

> **onReleased**(`options?`): `void`

Defined in: [src/async-semaphore.ts:233](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L233)

Internal handler executed when the semaphore is released.
Checks the waiting queue: if there is a task, dispatches the token to it;
otherwise, returns the token to the free pool and conditionally calls `resumeFn`.

#### Parameters

##### options?

[`BinarySemaphoreReleaseOptions`](../interfaces/BinarySemaphoreReleaseOptions.md)

Release options, may include a token.

#### Returns

`void`

***

### release()

> **release**(`options?`): `void`

Defined in: [src/async-semaphore.ts:401](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L401)

Releases the semaphore, incrementing available execution slots.

If there are tasks in the waiting queue, the next task will be dispatched.
This method decrements `activeCount` and emits a `'release'` event.

#### Parameters

##### options?

[`BinarySemaphoreReleaseOptions`](../interfaces/BinarySemaphoreReleaseOptions.md)

Release options.

#### Returns

`void`

***

### tryAcquire()

> **tryAcquire**(`options?`): `any`

Defined in: [src/async-semaphore.ts:328](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L328)

Attempts to acquire the semaphore immediately.

If the semaphore is not currently available, returns `undefined` immediately without entering the waiting queue.

#### Parameters

##### options?

[`BinarySemaphoreAcquireOptions`](../interfaces/BinarySemaphoreAcquireOptions.md)

Acquire options.

#### Returns

`any`

The token if acquired, or `undefined` if the semaphore is unavailable.

***

### unlock()

> **unlock**(`token?`): `void`

Defined in: [src/async-semaphore.ts:316](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/async-semaphore.ts#L316)

Unlocks the semaphore by returning a token to the free pool.

#### Parameters

##### token?

`any`

The token to return. If not provided, a new one is generated using the initialization function.

#### Returns

`void`
