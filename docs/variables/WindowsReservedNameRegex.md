[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / WindowsReservedNameRegex

# Variable: WindowsReservedNameRegex

> `const` **WindowsReservedNameRegex**: `RegExp`

Defined in: [src/filename.ts:23](https://github.com/isdk/util.js/blob/475c9b7c0fd3021ad878f0cd90721b4d517b8ba5/src/filename.ts#L23)

Regular expression pattern for reserved names on Windows systems.

Matches Windows reserved device names such as `CON`, `PRN`, `AUX`, `NUL`,
`COM1`-`COM9`, and `LPT1`-`LPT9` (case-insensitive).
