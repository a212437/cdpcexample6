// @ts-check
import { defineConfig } from 'astro/config';

// Static site for GitHub Pages project path: https://a212437.github.io/cdpcexample6/
export default defineConfig({
  site: 'https://a212437.github.io',
  base: '/cdpcexample6/',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  devToolbar: { enabled: false },
});
