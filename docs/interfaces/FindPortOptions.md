[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / FindPortOptions

# Interface: FindPortOptions

Defined in: [src/find-port.ts:6](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/find-port.ts#L6)

Options for finding an available port.

## Properties

### host?

> `optional` **host?**: `string`

Defined in: [src/find-port.ts:16](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/find-port.ts#L16)

The host address to bind to when checking port availability.
If not specified, the server listens on all available interfaces.

***

### retryCount?

> `optional` **retryCount?**: `number`

Defined in: [src/find-port.ts:11](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/find-port.ts#L11)

The maximum number of port retries when the requested port is unavailable.
Defaults to 10.
