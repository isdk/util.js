# Changelog

All notable changes to this project will be documented in this file. See [commit-and-tag-version](https://github.com/absolute-version/commit-and-tag-version) for commit guidelines.

## [0.3.13](https://github.com/isdk/util/compare/v0.3.12...v0.3.13) (2026-10-09)

### Features

* **find-port:** add withFreePort so callers can survive the probe/listen race ([2b04707](https://github.com/isdk/util/commit/2b04707fc00552792c91cb2a6ef83e6bc2b965d9))

## [0.3.12](https://github.com/isdk/util.js/compare/v0.3.11...v0.3.12) (2026-09-09)


### Bug Fixes

* **getMultiLevelExtname:** browser-safe extname semantics and export extname/basename ([b9fecbf](https://github.com/isdk/util.js/commit/b9fecbfd8e236207089b8b57f008c97cf4e27143))

## [0.3.11](https://github.com/isdk/util.js/compare/v0.3.10...v0.3.11) (2026-07-08)


### Features

* browser build, cross-platform CI, and comprehensive test coverage ([933f470](https://github.com/isdk/util.js/commit/933f470825f165a5d295f2102c88cf64918ef852))

## [0.3.10](https://github.com/isdk/util.js/compare/v0.3.9...v0.3.10) (2026-06-26)


### Features

* **extractCodeBlock:** add multi langs check supports ([d971c59](https://github.com/isdk/util.js/commit/d971c59e93608bec451d11c14e0201de6a4ea103))

## [0.3.9](https://github.com/isdk/util.js/compare/v0.3.8...v0.3.9) (2026-03-08)


### Features

* **util:** enhance findPort with host support, concurrency serialization, and privilege port jumping ([30c54a8](https://github.com/isdk/util.js/commit/30c54a8a455a9593000448de2a45f94a197d73de))

## [0.3.8](https://github.com/isdk/util.js/compare/v0.3.7...v0.3.8) (2026-03-05)


### Features

* **extract-code-block:** add language alias support and custom langMap option ([a8d1b95](https://github.com/isdk/util.js/commit/a8d1b956882a4c0a1a1d0b51534f978ac35eba4b))
* **extract-code-block:** support nested code blocks and CSS-like selectors ([2279f0b](https://github.com/isdk/util.js/commit/2279f0b4363625d4cd214e9bab0415d49b594498))

## [0.3.7](https://github.com/isdk/util.js/compare/v0.3.6...v0.3.7) (2026-02-16)

### Features

- **extract-code-block:** add index and all options to support specific or all block extraction ([20d4878](https://github.com/isdk/util.js/commit/20d48780d60e0a0a6f6a696a3efdfa46d4cb3b1e))

## [0.3.6](https://github.com/isdk/util.js/compare/v0.3.5...v0.3.6) (2026-02-13)

### Features

- add omitFunc arg to omitEmptyDeep ([61856e5](https://github.com/isdk/util.js/commit/61856e5b1bbb9d976eeb1fdfe1a4d88a26997dec))

## [0.3.5](https://github.com/isdk/util.js/compare/v0.3.4...v0.3.5) (2026-02-13)

### Features

- **util:** add omitDeepBy and omitEmptyDeep utilities ([40caefd](https://github.com/isdk/util.js/commit/40caefda2d376f288af37d8babc9da0357d94056))

## [0.3.4](https://github.com/isdk/util.js/compare/v0.3.3...v0.3.4) (2026-01-29)

## [0.3.3](https://github.com/isdk/util.js/compare/v0.3.2...v0.3.3) (2025-11-09)

### Features

- add BinarySemaphore, Semaphore Class ([f16d5d4](https://github.com/isdk/util.js/commit/f16d5d4ca9f2552ebf148e0a9183fbc56539b36a))
- add Deque class ([9d66d30](https://github.com/isdk/util.js/commit/9d66d3075c5e6812053d8716dfaafcad91192c3c))
- add findPort func ([0cf2a8c](https://github.com/isdk/util.js/commit/0cf2a8cb3b3da5d04eb2193367552759d9648e7b))
- add IntSet class ([c1c12e5](https://github.com/isdk/util.js/commit/c1c12e5ef732eaa23643d9c02b7cb56245f25211))
- add SignalGate Class ([9f62ff6](https://github.com/isdk/util.js/commit/9f62ff68cdfa145dd76ceb6587abfbec298ca0d2))
- add sleep func ([8789234](https://github.com/isdk/util.js/commit/8789234bc41011a3a18b8e5dffb9b2e90dbb2c88))

### Bug Fixes

- import Deque ([f6ac1e1](https://github.com/isdk/util.js/commit/f6ac1e1b241d01211870dd55d000c1e9d4daa404))
- pascal-case/camel-case should lowercase following uppercase ([52595dd](https://github.com/isdk/util.js/commit/52595ddb9edab4b6e796537b1c241041f55ba3a0))

### Refactor

- **build:** update packages ([f0b9a26](https://github.com/isdk/util.js/commit/f0b9a2614b39ed2b62c1dbf8fd04e8774d8db170))

## [0.3.2](https://github.com/isdk/util.js/compare/v0.3.1...v0.3.2) (2025-08-02)

### Features

- **config:** add existsSync to ConfigFile ([e52ad06](https://github.com/isdk/util.js/commit/e52ad0627fc33dea09d8db6ef431d619770364c0))

## [0.3.1](https://github.com/isdk/util.js/compare/v0.3.0...v0.3.1) (2025-05-13)

### Features

- add arrayHasAll func ([37cf8e6](https://github.com/isdk/util.js/commit/37cf8e647afe115375188dc281429b45345985c4))

## [0.3.0](https://github.com/isdk/util.js/compare/v0.2.0...v0.3.0) (2025-03-31)

### ⚠ BREAKING CHANGES

- change defaultFiles to []

### Refactor

- change defaultFiles to [] ([4a17f40](https://github.com/isdk/util.js/commit/4a17f40c6487cc8186e888c58b4e6268f4dcb357))

## [0.2.0](https://github.com/isdk/util.js/compare/v0.1.6...v0.2.0) (2025-03-31)

### ⚠ BREAKING CHANGES

- rename ConfigFile.load to loadSync, save to saveSync

### Bug Fixes

- **ts:** add ts type ([5fd8e73](https://github.com/isdk/util.js/commit/5fd8e7366752b418d5a4249534605240c27b04a6))

### Refactor

- rename ConfigFile.load to loadSync, save to saveSync ([6db2d91](https://github.com/isdk/util.js/commit/6db2d9183a0020b4684dd604078788d3db3480e8))

## [0.1.6](https://github.com/isdk/util.js/compare/v0.1.5...v0.1.6) (2025-03-31)

### Features

- add filename related functions ([337b476](https://github.com/isdk/util.js/commit/337b47688186bc271c622eb5b7ca550ac681e127))

## [0.1.5](https://github.com/isdk/util.js/compare/v0.1.4...v0.1.5) (2025-03-30)

### Bug Fixes

- try catch fileHandler error ([d57e048](https://github.com/isdk/util.js/commit/d57e048e4f751b04d987b4327c0ccab1379da1c3))

## [0.1.4](https://github.com/isdk/util.js/compare/v0.1.3...v0.1.4) (2025-03-30)

### Refactor

- can stop scan dir ([f467c50](https://github.com/isdk/util.js/commit/f467c507a8cfd31890519496ac9059c8ad3f8d03))

## [0.1.3](https://github.com/isdk/util.js/compare/v0.1.2...v0.1.3) (2025-03-30)

### Features

- add toCapitalCase ([d56ec17](https://github.com/isdk/util.js/commit/d56ec17a58f2c8d32fa62a973286199a24a5c2c7))

## [0.1.2](https://github.com/isdk/util.js/compare/v0.1.1...v0.1.2) (2025-03-30)

### Features

- add toPascalCase and toCamelCase funcs ([eefcce4](https://github.com/isdk/util.js/commit/eefcce497d9627d64cf0e5994f690e0788d05b3b))

### Bug Fixes

- **build:** entry index only ([79fcdde](https://github.com/isdk/util.js/commit/79fcdde5490ce675c34a8f772113e8a202beea65))
- **ts:** export LoadConfigFileOptions ([fbe7e23](https://github.com/isdk/util.js/commit/fbe7e230d04e41c4322b34f49936efde07dde2a9))

## 0.1.1 (2025-03-30)
