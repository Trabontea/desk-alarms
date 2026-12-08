import { defineConfig } from 'vite';

export default defineConfig({
  // Relative asset paths ("./assets/...") so the built site works on GitHub Pages
  // at https://<user>.github.io/<repo>/ whatever the repository is named,
  // and also at the root of any other host.
  base: './',
});
