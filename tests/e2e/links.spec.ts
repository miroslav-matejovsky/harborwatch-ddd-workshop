/**
 * Hash-link checker (plan step 16): every internal link with a fragment, on every built page, must point to an
 * element that exists on the target page. Reads the built HTML in dist/, so run it after `pnpm build`.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { expect, test } from '@playwright/test';

const dist = join(import.meta.dirname, '../../dist');
const base = (process.env['BASE'] ?? '/harborwatch-ddd-workshop').replace(/\/$/, '');

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? htmlFiles(p) : p.endsWith('.html') ? [p] : [];
  });
}

test('every internal #link resolves to an element on its target page', () => {
  const pages = new Map<string, { ids: Set<string>; html: string }>();
  for (const file of htmlFiles(dist)) {
    const route = `${base}/${relative(dist, file)
      .replace(/index\.html$/, '')
      .replace(/\\/g, '/')}`;
    const html = readFileSync(file, 'utf8');
    const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]!));
    pages.set(route, { ids, html });
  }
  const broken: string[] = [];
  // Hashes handled by scripts rather than element ids.
  const dynamic = (route: string, hash: string) => route.endsWith('/deck/') || /^board-step-\d$/.test(hash);
  for (const [from, { html }] of pages) {
    for (const m of html.matchAll(/href="([^"]*#[^"]+)"/g)) {
      const href = m[1]!.replace(/&amp;/g, '&');
      if (/^[a-z]+:/i.test(href)) continue;
      const [path, rawHash] = href.split('#');
      const hash = decodeURIComponent(rawHash ?? '');
      const target = path ? (path.endsWith('/') ? path : `${path}/`) : from;
      const page = pages.get(target);
      if (!page) {
        broken.push(`${from} → ${href} (no such page)`);
        continue;
      }
      if (!dynamic(target, hash) && !page.ids.has(hash)) broken.push(`${from} → ${href}`);
    }
  }
  expect(broken).toEqual([]);
});

test('deck slide hashes used in links exist as slides', () => {
  const deck = readFileSync(join(dist, 'deck/index.html'), 'utf8');
  const slides = new Set(
    [...deck.matchAll(/data-slide[^>]*\sid="([^"]+)"|\sid="([^"]+)"[^>]*data-slide/g)].map((m) => m[1] ?? m[2]),
  );
  for (const file of htmlFiles(dist)) {
    for (const m of readFileSync(file, 'utf8').matchAll(/href="[^"]*\/deck\/#([^"/]+)/g))
      expect(slides.has(m[1]!), m[1]).toBe(true);
  }
});
