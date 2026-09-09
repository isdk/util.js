[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / basename

# Function: basename()

> **basename**(`name`, `ext`): `string`

Defined in: [src/get-multi-level-extname.ts:40](https://github.com/isdk/util.js/blob/475c9b7c0fd3021ad878f0cd90721b4d517b8ba5/src/get-multi-level-extname.ts#L40)

Strips the extension from a filename.
Browser-compatible replacement for `path.basename(name, ext)`.

NOTE: This function does NOT verify that the given `ext` actually matches
the suffix of `name`. It is designed for internal use within
`getMultiLevelExtname` where `ext` is always the exact result of
`extname()`. External callers should ensure `ext` matches the suffix.

## Parameters

### name

`string`

The filename

### ext

`string`

The extension to strip

## Returns

`string`

The filename without the extension
