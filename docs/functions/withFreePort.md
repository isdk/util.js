[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / withFreePort

# Function: withFreePort()

> **withFreePort**\<`T`\>(`fn`, `port?`, `options?`): `Promise`\<`T`\>

Defined in: [src/find-port.ts:97](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/find-port.ts#L97)

Reserves a port for a callback, so the callback can bind it.

The probe socket is closed immediately before `fn` runs, which shrinks the
window between "confirmed free" and "the caller binds it" down to the
callback's own setup. If the callback then rejects with `EADDRINUSE` or
`EACCES` — the race still happened, or something else took the port — the
port number is advanced and `fn` is called again, up to `retryCount` times.
A race therefore costs a retry instead of failing the caller.

## Type Parameters

### T

`T`

## Parameters

### fn

(`port`) => `T` \| `Promise`\<`T`\>

Called with the port to bind. **May run more than once**, so it
  must be re-runnable: release anything it acquired before rejecting, and do
  not accumulate state across attempts.

### port?

`string` \| `number`

The starting port number or a string representation of it. Defaults to 0 (random port).

### options?

`number` \| [`FindPortOptions`](../interfaces/FindPortOptions.md)

Either the retry count (number) or an options object.

## Returns

`Promise`\<`T`\>

Whatever `fn` resolved to.

## Example

```ts
await withFreePort(async (port) => {
  await server.start({ port, host: 'localhost' })
  await runAssertions()
  await server.stop()
}, 3316, { host: 'localhost' })
```

## Remarks

A port cannot be held open *and* bound by the caller at the same time: two
listeners on one TCP port conflict, and Node's `net.Server` does not expose
`SO_REUSEPORT`. So this function reserves by retrying, not by holding.
