[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / parseFrontMatter

# Function: parseFrontMatter()

> **parseFrontMatter**(`value`, `delimiter?`): `object`

Defined in: [src/front-matter.ts:39](https://github.com/isdk/util.js/blob/475c9b7c0fd3021ad878f0cd90721b4d517b8ba5/src/front-matter.ts#L39)

Parses front matter from a string.

Front matter is metadata delimited by `---` (or a custom delimiter) at the beginning of a file,
commonly used in Markdown files. The front matter content is parsed as YAML.
Leading empty lines and comment lines (starting with `#`) before the delimiter are ignored.

## Parameters

### value

`string`

The input string that may contain front matter.

### delimiter?

`string` = `FrontMatterDelimiter`

The delimiter string used to mark the start and end of front matter.
                   Defaults to `'---'`.

## Returns

`object`

An object with:
  - `data`: The parsed YAML front matter as an object (empty object if no front matter is found).
  - `content`: The remaining text after the front matter (the original value if no front matter is found).

### content

> **content**: `string`

### data

> **data**: `any`

## Examples

```ts
const result = parseFrontMatter(`---
title: Hello
date: 2024-01-01
---
Content here`);
console.log(result.data);   // { title: 'Hello', date: '2024-01-01' }
console.log(result.content);// 'Content here'
```

```ts
// Without front matter
const result = parseFrontMatter('Just content');
console.log(result.data);    // {}
console.log(result.content); // 'Just content'
```
