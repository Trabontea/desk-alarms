// Runs before every test file.
import { resolve } from 'node:path';
import { renderHtmlFile } from '../build/html-includes.js';

// jsdom does not implement <dialog> popups yet: add the minimum the app uses.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
}
if (!HTMLDialogElement.prototype.close) {
  HTMLDialogElement.prototype.close = function close() {
    this.open = false;
  };
}

/** Put the real <body> of index.html (with its partials filled in) into the test document. */
export function loadIndexHtml() {
  // Vitest runs from the project root (where vite.config.js is)
  const html = renderHtmlFile(resolve(process.cwd(), 'index.html'));
  const parsed = new DOMParser().parseFromString(html, 'text/html');
  document.body.innerHTML = parsed.body.innerHTML; // scripts inserted this way don't run
}
