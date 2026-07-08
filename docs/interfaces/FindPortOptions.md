[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / FindPortOptions

# Interface: FindPortOptions

Defined in: [src/find-port.ts:6](https://github.com/isdk/util.js/blob/1f53f4ae2e17d0b482cc650ed2bcec0d3ccc20cb/src/find-port.ts#L6)

Options for finding an available port.

## Properties

### host?

> `optional` **host?**: `string`

Defined in: [src/find-port.ts:16](https://github.com/isdk/util.js/blob/1f53f4ae2e17d0b482cc650ed2bcec0d3ccc20cb/src/find-port.ts#L16)

The host address to bind to when checking port availability.
If not specified, the server listens on all available interfaces.

***

### retryCount?

> `optional` **retryCount?**: `number`

Defined in: [src/find-port.ts:11](https://github.com/isdk/util.js/blob/1f53f4ae2e17d0b482cc650ed2bcec0d3ccc20cb/src/find-port.ts#L11)

The maximum number of port retries when the requested port is unavailable.
Defaults to 10.
