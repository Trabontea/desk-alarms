// The <include> partials system used to build index.html.
import { it, expect } from 'vitest';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { renderIncludes, renderHtmlFile } from '../build/html-includes.js';

function tempDir(files) {
  const dir = mkdtempSync(join(tmpdir(), 'includes-'));
  for (const [name, content] of Object.entries(files)) writeFileSync(join(dir, name), content);
  return dir;
}

it('replaces an include with the partial, filling in its parameters', () => {
  const dir = tempDir({ 'card.html': '<p id="card-{{ id }}">{{title}}</p>' });
  expect(renderIncludes('<div><include src="card.html" id="a" title="Hi there" /></div>', dir))
    .toBe('<div><p id="card-a">Hi there</p></div>');
});

it('expands includes inside partials, relative to the partial', () => {
  const dir = tempDir({ 'outer.html': '[<include src="inner.html" />]', 'inner.html': 'inner' });
  expect(renderIncludes('<include src="outer.html" />', dir)).toBe('[inner]');
});

it('fails loudly on a missing parameter or an include loop', () => {
  const dir = tempDir({ 'card.html': '{{ title }}', 'loop.html': '<include src="loop.html" />' });
  expect(() => renderIncludes('<include src="card.html" />', dir)).toThrow('needs a "title" attribute');
  expect(() => renderIncludes('<include src="loop.html" />', dir)).toThrow('nested too deeply');
});

it('index.html renders with no include tags or placeholders left over', () => {
  const html = renderHtmlFile(resolve(process.cwd(), 'index.html'));
  expect(html).not.toMatch(/<include\b|\{\{/);
});
