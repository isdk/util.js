import { parseYaml } from './yaml.js'
import { removeLeadingEmptyLines } from './remove-leading-empty-lines.js'

const FrontMatterDelimiter = '---'

/**
 * Parses front matter from a string.
 *
 * Front matter is metadata delimited by `---` (or a custom delimiter) at the beginning of a file,
 * commonly used in Markdown files. The front matter content is parsed as YAML.
 * Leading empty lines and comment lines (starting with `#`) before the delimiter are ignored.
 *
 * @param value - The input string that may contain front matter.
 * @param delimiter - The delimiter string used to mark the start and end of front matter.
 *                    Defaults to `'---'`.
 * @returns An object with:
 *   - `data`: The parsed YAML front matter as an object (empty object if no front matter is found).
 *   - `content`: The remaining text after the front matter (the original value if no front matter is found).
 *
 * @example
 * ```ts
 * const result = parseFrontMatter(`---
 * title: Hello
 * date: 2024-01-01
 * ---
 * Content here`);
 * console.log(result.data);   // { title: 'Hello', date: '2024-01-01' }
 * console.log(result.content);// 'Content here'
 * ```
 *
 * @example
 * ```ts
 * // Without front matter
 * const result = parseFrontMatter('Just content');
 * console.log(result.data);    // {}
 * console.log(result.content); // 'Just content'
 * ```
 */
export function parseFrontMatter(
  value: string,
  delimiter: string = FrontMatterDelimiter
) {
  const start = delimiter.length
  const _value = removeLeadingEmptyLines(value)

  if (
    _value.startsWith(delimiter) &&
    (_value[delimiter.length] === '\n' || _value[delimiter.length] === '\r')
  ) {
    let end = _value.indexOf('\n' + delimiter, start)
    if (end !== -1) {
      const data = _value.slice(start, end)
      end += delimiter.length + 1
      while (_value[end] === '\n' || _value[end] === '\r') {
        end++
      }
      const content = _value.slice(end)
      return {
        data: parseYaml(data) || {},
        content,
      }
    }
  }

  return {
    data: {},
    content: value,
  }
}
