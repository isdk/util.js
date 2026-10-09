[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / FilenameReservedRegex

# Variable: FilenameReservedRegex

> `const` **FilenameReservedRegex**: `RegExp`

Defined in: [src/filename.ts:15](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/filename.ts#L15)

Regular expression pattern for reserved characters in a filename.

Matches characters that are not allowed in filenames across operating systems:
`<`, `>`, `:`, `"`, `/`, `\\`, `|`, `?`, `*`, and control characters `\u0000-\u001F`.

**Important:** Do not use the `g` flag on this regex directly. When a regex with the `g` flag is executed
multiple times, it will begin where it left off on the last match.
Use [filenameReservedRegex](../functions/filenameReservedRegex.md) instead for repeated matching.
