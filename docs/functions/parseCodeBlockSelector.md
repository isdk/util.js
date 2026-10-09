[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / parseCodeBlockSelector

# Function: parseCodeBlockSelector()

> **parseCodeBlockSelector**(`lang?`): [`CodeBlockSelectorPart`](../interfaces/CodeBlockSelectorPart.md)[]

Defined in: [src/extract-code-block.ts:160](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/extract-code-block.ts#L160)

Parses a selector string into an array of structured [CodeBlockSelectorPart](../interfaces/CodeBlockSelectorPart.md) objects.

## Parameters

### lang?

`string` \| `string`[]

The selector string.

## Returns

[`CodeBlockSelectorPart`](../interfaces/CodeBlockSelectorPart.md)[]

An array of parsed selector parts.

## Example

```ts
parseCodeBlockSelector('md > ts');
// => [{combinator: ' ', lang: 'md'}, {combinator: '>', lang: 'ts'}]
```
