[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / LoadConfigFileOptions

# Interface: LoadConfigFileOptions

Defined in: [src/config-file.ts:28](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/config-file.ts#L28)

Options for loading or saving configuration files.

## Properties

### externalFile?

> `optional` **externalFile?**: `string`

Defined in: [src/config-file.ts:40](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/config-file.ts#L40)

An optional external file path to load if the primary config file is not found.
If the path is relative, it is resolved relative to the directory of the primary filename.

***

### extLevel?

> `optional` **extLevel?**: `number`

Defined in: [src/config-file.ts:35](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/config-file.ts#L35)

The number of extension levels to consider when resolving the file.
For example, with `extLevel: 2`, a filename `config.tar.gz` would match
both `.tar.gz` and `.gz` extensions.
Defaults to 1.
