import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';

/**
 * Injects `/dev/styleguide` and `/dev/playground/*` only while running `astro dev`,
 * so these pages never reach the production build (plan step 02).
 * Set DEV_ROUTES=1 to include them in a build (used by the styleguide axe tests).
 */
export default function devRoutes(): AstroIntegration {
  return {
    name: 'harborwatch:dev-routes',
    hooks: {
      'astro:config:setup': ({ command, injectRoute }) => {
        if (command !== 'dev' && process.env['DEV_ROUTES'] !== '1') return;

        const devPages = new URL('../dev-pages/', import.meta.url);
        injectRoute({ pattern: '/dev/styleguide', entrypoint: new URL('styleguide.astro', devPages) });

        const playground = new URL('playground/', devPages);
        for (const file of readdirSync(fileURLToPath(playground))) {
          const match = /^(.+)\.(astro|mdx)$/.exec(file);
          if (!match) continue;
          injectRoute({ pattern: `/dev/playground/${match[1]}`, entrypoint: new URL(file, playground) });
        }
      },
    },
  };
}
