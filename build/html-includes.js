// ===== HTML partials: <include src="..." name="value" /> =====
// Replaces each include tag with the content of the file in `src` (resolved
// relative to the file that contains the tag). Every other attribute is a
// parameter: {{ name }} inside the partial is replaced by its value.
// Used by the Vite plugin in vite.config.js and by the tests (tests/setup.js),
// so both see exactly the same page.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const INCLUDE_TAG = /<include\s+([^>]*?)\s*\/>/g;
const ATTRIBUTE = /([\w-]+)="([^"]*)"/g;
const PLACEHOLDER = /\{\{\s*([\w-]+)\s*\}\}/g;
const MAX_DEPTH = 10;

/** Expand every include tag in `html`. `baseDir` is the folder of the file `html` came from. */
export function renderIncludes(html, baseDir, depth = 0) {
  if (depth > MAX_DEPTH) throw new Error('HTML includes nested too deeply (include loop?)');

  return html.replace(INCLUDE_TAG, (tag, attributeText) => {
    const { src, ...params } = Object.fromEntries(
      [...attributeText.matchAll(ATTRIBUTE)].map(([, name, value]) => [name, value]),
    );
    if (!src) throw new Error(`<include> is missing src: ${tag}`);

    const file = resolve(baseDir, src);
    const partial = readFileSync(file, 'utf8').replace(PLACEHOLDER, (_, name) => {
      if (!(name in params)) throw new Error(`${src} needs a "${name}" attribute: ${tag}`);
      return params[name];
    });
    return renderIncludes(partial, dirname(file), depth + 1);
  });
}

/** Read an HTML file and expand its includes. */
export function renderHtmlFile(file) {
  return renderIncludes(readFileSync(file, 'utf8'), dirname(file));
}
