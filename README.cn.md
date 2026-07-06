# 工具函数库

本包提供了一组实用的工具函数。

[![Version](https://img.shields.io/npm/v/@isdk/util.svg)](https://npmjs.org/package/@isdk/util)
[![Downloads/week](https://img.shields.io/npm/dw/@isdk/util.svg)](https://npmjs.org/package/@isdk/util)

## 浏览器支持

本包同时支持 Node.js 和浏览器环境。所有 23 个模块均可通过原生实现或轻量级 shim 在浏览器中使用。

### 导入方式

**1. 自动打包工具解析（推荐）：**

```ts
import { sleep, Deque, ConfigFile, findPort } from '@isdk/util'
```

当您的打包工具（webpack、Vite、Rollup、esbuild 等）的目标环境为浏览器时，会自动通过 `package.json` 中的 `browser` 字段选择浏览器构建版本。无需特殊配置。

**2. 显式导入浏览器入口：**

```ts
import { sleep, Deque, ConfigFile, findPort } from '@isdk/util/browser'
```

当您希望显式导入浏览器构建版本，或使用的运行时环境不支持 `browser` 字段时，请使用此方式。

**3. 直接 ESM 导入（CDN）：**

```ts
import { sleep } from 'https://cdn.jsdelivr.net/npm/@isdk/util@latest/dist/browser.mjs'
```
> **注意：** CDN 导入仅适用于快速原型开发。生产环境请指定具体版本（例如 `@0.3.10`）。

### 使用示例

#### 基础工具

```ts
import { sleep, Deque, IntSet } from '@isdk/util'

// 休眠
await sleep(1000)

// 双端队列
const queue = new Deque<number>([1, 2, 3])
queue.push(4)
const item = queue.shift() // 1

// 整数位域集合
const set = new IntSet()
set.add(0).add(2).add(4)
set.has(2) // true
```

#### 字符串工具

```ts
import { toCamelCase, toPascalCase, toCapitalCase } from '@isdk/util'

toCamelCase('hello-world')    // 'helloWorld'
toPascalCase('hello-world')   // 'HelloWorld'
toCapitalCase('hello_world')  // 'Hello World'
```

#### 内存配置文件 (ConfigFile)

```ts
import { ConfigFile } from '@isdk/util'

// 将配置保存到内存存储中
ConfigFile.saveSync('app.config.yaml', { name: 'my-app', version: 2 })

// 检查是否存在
ConfigFile.existsSync('app.config.yaml') // true

// 读取配置
const config = ConfigFile.loadSync('app.config.yaml')
console.log(config.name) // 'my-app'
```

#### 虚拟文件夹遍历

```ts
import {
  VirtualFileSystem,
  traverseFolder,
  type BrowserDirent,
} from '@isdk/util'

// 设置虚拟目录结构
VirtualFileSystem.register('/project', [
  { name: 'src', isFile: () => false, isDirectory: () => true },
  { name: 'package.json', isFile: () => true, isDirectory: () => false },
])
VirtualFileSystem.register('/project/src', [
  { name: 'index.ts', isFile: () => true, isDirectory: () => false },
  { name: 'utils.ts', isFile: () => true, isDirectory: () => false },
])

// 遍历目录
await traverseFolder('/project', (filePath, entry) => {
  console.log(entry.isDirectory() ? '[DIR]' : '[FILE]', filePath)
})
// 输出：
// [DIR]  /project/src
// [FILE] /project/package.json
// [FILE] /project/src/index.ts
// [FILE] /project/src/utils.ts
```

#### 端口验证

```ts
import { findPort } from '@isdk/util'

// 验证指定端口
await findPort(3000)     // 3000
await findPort(70000)   // 抛出异常 'Port out of range: 70000'

// 获取随机端口
await findPort(0)        // 例如 42153
await findPort()         // 例如 18734
```

### 模块兼容性

所有模块在两个环境中均可工作。部分模块在 Node.js API 不可用时使用浏览器兼容的 shim：

| 模块 | 浏览器说明 |
|--------|-----------|
| `array-has-all` | — |
| `async-semaphore` | 使用 `events-ex`（浏览器友好） |
| `async-signal-gate` | — |
| `config-file` | 使用内存 `Map` 存储代替文件系统 |
| `deque` | — |
| `extract-code-block` | — |
| `filename` | 原生路径操作，无 `path` 依赖 |
| `find-port` | 验证端口号，不实际进行 TCP 连接 |
| `front-matter` | — |
| `get-multi-level-extname` | 原生路径操作，无 `path` 依赖 |
| `glob` | 原生路径操作，无 `path` 依赖 |
| `include-files` | — |
| `intset` | — |
| `is-string-in` | — |
| `omit-deep-by` | — |
| `omit-empty-deep` | — |
| `remove-leading-empty-lines` | — |
| `sleep` | `yieldExec` 使用 `setImmediate` 回退方案 |
| `to-camel-case` | — |
| `to-pascal-case` | — |
| `to-capital-case` | — |
| `traverse-folder` | 使用内存 `VirtualFileSystem` |
| `yaml` | — |

### 浏览器特定行为

- **`ConfigFile`**：使用内存 `Map` 作为后端存储，代替文件系统。页面刷新后数据不会持久化。默认支持 `.yml`、`.yaml` 和 `.json` 格式。

- **`findPort`**：验证端口号并返回它。由于浏览器中没有 TCP 协议栈，`port: 0` 返回随机端口号，`host` 和 `retryCount` 等选项会被接受但忽略。

- **`traverseFolder` / `traverseFolderSync`**：使用 `VirtualFileSystem` 模拟目录遍历。在遍历前需要使用 `VirtualFileSystem.register()` 注册目录和文件。

- **`yieldExec`**：在可用时使用 `setImmediate`（Node.js），在浏览器中回退到 `setTimeout(fn, 0)`。

- **`filename`**：所有路径操作均使用原生实现，不依赖 Node 的 `path` 模块。Unix（`/`）和 Windows（`\\`）路径分隔符都会被自动检测和处理。

- **`getMultiLevelExtname` 和 `glob`**：路径操作（`extname`、`basename`、`relative`）内联实现，无 `path` 模块依赖。
