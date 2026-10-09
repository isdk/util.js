[**@isdk/util**](../README.md)

***

[@isdk/util](../globals.md) / registerYamlTag

# Function: registerYamlTag()

> **registerYamlTag**(`tags`): `void`

Defined in: [src/yaml.ts:34](https://github.com/isdk/util.js/blob/2b04707fc00552792c91cb2a6ef83e6bc2b965d9/src/yaml.ts#L34)

Registers custom YAML tags to be used in parsing and stringifying YAML content.

## Parameters

### tags

`"null"` \| `"map"` \| `Tags` \| `ScalarTag` \| `CollectionTag` \| `"binary"` \| `"bool"` \| `"float"` \| `"floatExp"` \| `"floatNaN"` \| `"floatTime"` \| `"int"` \| `"intHex"` \| `"intOct"` \| `"intTime"` \| `"merge"` \| `"omap"` \| `"pairs"` \| `"seq"` \| `"set"` \| `"timestamp"`

A single tag or an array of tags to register.

## Returns

`void`

## Example

```typescript
import { registerYamlTag } from './yaml';

const customTag = {
  tag: '!custom',
  resolve: (value) => `resolved-${value}`,
};
registerYamlTag(customTag);
```
