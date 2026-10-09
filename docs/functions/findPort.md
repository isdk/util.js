[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / findPort

# Function: findPort()

> **findPort**(`port`, `options?`): `Promise`\<`number`\>

Defined in: [src/find-port.ts:50](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/find-port.ts#L50)

Finds an available port.

## Parameters

### port

`string` \| `number` \| `undefined`

The starting port number or a string representation of it. Defaults to 0 (random port).

### options?

`number` \| [`FindPortOptions`](../interfaces/FindPortOptions.md)

Either the retry count (number) or an options object.

## Returns

`Promise`\<`number`\>

A promise that resolves to the available port number.

## Remarks

The returned number is **advisory**. Availability is confirmed by binding a
temporary server, which is closed before this function resolves, so between
that close and the caller's own `listen()` another process can take the port.
The internal queue only serialises probes **within this process** — vitest
workers, sibling test runs and unrelated programs are not covered by it.

If the caller does not care which port it gets, pass `0` and let the kernel
pick one at `listen()` time: that is atomic and has no window at all.
If the caller must know the number in advance, prefer [withFreePort](withFreePort.md),
which shrinks the window and recovers from the race instead of failing.
