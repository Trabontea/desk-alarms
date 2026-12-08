import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { renderIncludes } from './build/html-includes.js';

const PARTIALS_DIR = fileURLToPath(new URL('./partials', import.meta.url));

/** Expands <include src="..." /> tags in index.html (see build/html-includes.js). */
function htmlIncludes() {
  return {
    name: 'html-includes',
    transformIndexHtml: {
      order: 'pre', // before Vite processes the HTML, so links inside partials are handled too
      handler: (html, { filename }) => renderIncludes(html, resolve(filename, '..')),
    },
    // Partials are not modules, so editing one would not refresh the page by itself
    hotUpdate({ file }) {
      if (this.environment.name === 'client' && resolve(file).startsWith(PARTIALS_DIR)) {
        this.environment.hot.send({ type: 'full-reload' });
        return [];
      }
    },
  };
}

export default defineConfig({
  plugins: [htmlIncludes()],

  // Relative asset paths ("./assets/...") so the built site works on GitHub Pages
  // at https://<user>.github.io/<repo>/ whatever the repository is named,
  // and also at the root of any other host.
  base: './',

  // Unit tests (Vitest)
  test: {
    include: ['tests/**/*.test.js'],
    environment: 'jsdom', // a simulated browser: document, window, localStorage
    setupFiles: ['tests/setup.js'],
    restoreMocks: true, // undo vi.spyOn() after each test
    unstubGlobals: true, // undo vi.stubGlobal() after each test
  },
});
