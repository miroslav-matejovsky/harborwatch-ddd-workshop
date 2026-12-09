/**
 * PDF export (plan step 12): `pnpm deck:pdf` and `pnpm cheatsheet:pdf`.
 * Serves the built site with `astro preview`, prints the page with Playwright and writes to exports/.
 *
 *   node scripts/export-pdf.ts deck [--notes] [--variant=90]
 *   node scripts/export-pdf.ts cheat-sheet
 *
 * Run `pnpm build` first.
 */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const target = process.argv[2] ?? 'deck';
const notes = process.argv.includes('--notes');
const variant = process.argv.find((a) => a.startsWith('--variant='))?.split('=')[1] === '90' ? '90' : '60';
const port = 4329;
const base = (process.env['BASE'] ?? '/harborwatch-ddd-workshop').replace(/\/$/, '');
const origin = `http://localhost:${port}${base}`;

async function waitForServer(url: string, tries = 60): Promise<void> {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`The preview server did not start at ${url}. Did you run pnpm build?`);
}

const server = spawn('pnpm', ['exec', 'astro', 'preview', '--port', String(port), '--ignore-lock'], {
  stdio: 'ignore',
  detached: true,
});

try {
  await waitForServer(`${origin}/`);
  mkdirSync('exports', { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  if (target === 'deck') {
    const query = new URLSearchParams({ print: '1' });
    if (notes) query.set('notes', '1');
    if (variant === '90') query.set('variant', '90');
    await page.goto(`${origin}/deck/?${query}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-deck][data-ready]');
    await page.emulateMedia({ media: 'print' });
    const file = `exports/deck${variant === '90' ? '-90' : ''}${notes ? '-notes' : ''}.pdf`;
    await page.pdf(
      notes
        ? { path: file, width: '1600px', printBackground: true }
        : { path: file, width: '1600px', height: '900px', printBackground: true, preferCSSPageSize: true },
    );
    console.log(`Wrote ${file}`);
  } else if (target === 'cheat-sheet') {
    await page.goto(`${origin}/cheat-sheet/`, { waitUntil: 'networkidle' });
    await page.emulateMedia({ media: 'print' });
    await page.pdf({ path: 'exports/cheat-sheet.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true });
    console.log('Wrote exports/cheat-sheet.pdf');
  } else {
    throw new Error(`Unknown target "${target}". Use deck or cheat-sheet.`);
  }
  await browser.close();
} finally {
  if (server.pid) process.kill(-server.pid);
}
