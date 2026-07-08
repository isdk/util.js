[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / glob

# Function: glob()

> **glob**(`filepath`, `pattern`, `rootDir?`): `boolean` \| `undefined`

Defined in: [src/glob.ts:40](https://github.com/isdk/util.js/blob/1f53f4ae2e17d0b482cc650ed2bcec0d3ccc20cb/src/glob.ts#L40)

Matches a file path against a list of glob patterns.

This function checks if the given `filepath` matches any of the provided glob `pattern`s.
If a `rootDir` is specified, the `filepath` will first be converted to a relative path
based on the `rootDir`.

## Parameters

### filepath

`string`

The file path to match.

### pattern

`string`[]

An array of glob patterns to match against.

### rootDir?

`string`

(Optional) The root directory used to calculate the relative path of `filepath`.

## Returns

`boolean` \| `undefined`

Returns `true` if the `filepath` matches any of the patterns, otherwise `false`.

## Example

```typescript
import { glob } from './glob';

const filepath = '/home/user/project/src/index.ts';
const patterns = ['src/*.ts', '!src/test.ts'];
const rootDir = '/home/user/project';

const result = glob(filepath, patterns, rootDir);
console.log(result); // true
```
