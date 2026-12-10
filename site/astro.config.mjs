import {defineConfig} from 'astro/config';

// GitHub Pages: https://selcukozdemir23.github.io/KalkKil/
// Yerelde derlenir, gh-pages dalına itilir (deploy.sh); Actions kullanılmaz.
export default defineConfig({
  site: 'https://selcukozdemir23.github.io',
  base: '/KalkKil',
  trailingSlash: 'always',
  build: {inlineStylesheets: 'always'},
});
