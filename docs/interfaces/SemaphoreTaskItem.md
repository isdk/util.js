[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / SemaphoreTaskItem

# Interface: SemaphoreTaskItem

Defined in: [src/async-semaphore.ts:131](https://github.com/isdk/util.js/blob/475c9b7c0fd3021ad878f0cd90721b4d517b8ba5/src/async-semaphore.ts#L131)

Structure of an internal waiting task item.

## Extends

- [`BinarySemaphoreAcquireOptions`](BinarySemaphoreAcquireOptions.md)

## Indexable

> \[`n`: `string`\]: `any`

Allows extending with additional custom options.

## Properties

### reject

> **reject**: (`reason?`) => `void`

Defined in: [src/async-semaphore.ts:139](https://github.com/isdk/util.js/blob/475c9b7c0fd3021ad878f0cd90721b4d517b8ba5/src/async-semaphore.ts#L139)

Reject function called when acquisition fails (e.g., on abort).

#### Parameters

##### reason?

`any`

#### Returns

`void`

***

### resolve

> **resolve**: (`value`) => `void`

Defined in: [src/async-semaphore.ts:135](https://github.com/isdk/util.js/blob/475c9b7c0fd3021ad878f0cd90721b4d517b8ba5/src/async-semaphore.ts#L135)

Resolve function called on successful acquisition, receiving the release function.

#### Parameters

##### value

`any`

#### Returns

`void`

***

### signal?

> `optional` **signal?**: `AbortSignal`

Defined in: [src/async-semaphore.ts:78](https://github.com/isdk/util.js/blob/475c9b7c0fd3021ad878f0cd90721b4d517b8ba5/src/async-semaphore.ts#L78)

Optional `AbortSignal` to cancel the acquire operation.
If the signal is aborted before a token is acquired, the returned Promise will be rejected
with an `AbortError`.

#### Inherited from

[`BinarySemaphoreAcquireOptions`](BinarySemaphoreAcquireOptions.md).[`signal`](BinarySemaphoreAcquireOptions.md#signal)

***

### token?

> `optional` **token?**: `any`

Defined in: [src/async-semaphore.ts:143](https://github.com/isdk/util.js/blob/475c9b7c0fd3021ad878f0cd90721b4d517b8ba5/src/async-semaphore.ts#L143)

Token associated with this task.
