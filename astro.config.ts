import mdx from '@astrojs/mdx';
import svelte from '@astrojs/svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, fontProviders } from 'astro/config';
import devRoutes from './src/integrations/dev-routes';

// Hosting (decision #8, provisional): GitHub Pages project site.
// Override with SITE / BASE env vars for another host or a custom domain;
// the offline laptop build uses the same output served at the BASE path.
const site = process.env.SITE ?? 'https://miroslav-matejovsky.github.io';
const base = process.env.BASE ?? '/harborwatch-ddd-workshop';

const fontFile = (pkg: string, file: string) => `./node_modules/@fontsource-variable/${pkg}/files/${file}`;

// https://astro.build/config
export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  integrations: [svelte(), mdx(), devRoutes()],
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Atkinson Hyperlegible Next',
      cssVariable: '--font-atkinson',
      fallbacks: ['system-ui', 'sans-serif'],
      options: {
        variants: [
          {
            weight: '200 800',
            style: 'normal',
            src: [fontFile('atkinson-hyperlegible-next', 'atkinson-hyperlegible-next-latin-wght-normal.woff2')],
          },
          {
            weight: '200 800',
            style: 'italic',
            src: [fontFile('atkinson-hyperlegible-next', 'atkinson-hyperlegible-next-latin-wght-italic.woff2')],
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'JetBrains Mono',
      cssVariable: '--font-jetbrains',
      fallbacks: ['ui-monospace', 'monospace'],
      options: {
        variants: [
          {
            weight: '100 800',
            style: 'normal',
            src: [fontFile('jetbrains-mono', 'jetbrains-mono-latin-wght-normal.woff2')],
          },
        ],
      },
    },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
