[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / findPort

# Function: findPort()

> **findPort**(`port`, `options?`): `Promise`\<`number`\>

Defined in: [src/find-port.ts:28](https://github.com/isdk/util.js/blob/1f53f4ae2e17d0b482cc650ed2bcec0d3ccc20cb/src/find-port.ts#L28)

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
