/**
 * JS size budget (plan steps 11 and 16): reads the built HTML and `_astro/*.js` chunks in dist/, walks transitive
 * ES module imports, and verifies that pages without islands stay near zero JS and every island stays within budget.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { expect, test } from '@playwright/test';

const dist = join(import.meta.dirname, '../../dist');
const astroDir = join(dist, '_astro');
const KB = 1024;

const gzBytes = (text: string | Buffer) => gzipSync(text).byteLength;

function chunkDeps(file: string): string[] {
  const src = readFileSync(join(astroDir, file), 'utf8');
  return [...new Set([...src.matchAll(/["']\.\/([^"']+\.js)["']/g)].map((m) => m[1]!))];
}

function closure(entries: string[]): Set<string> {
  const seen = new Set<string>();
  const queue = [...entries];
  while (queue.length > 0) {
    const cur = queue.pop()!;
    if (seen.has(cur)) continue;
    seen.add(cur);
    for (const dep of chunkDeps(cur)) queue.push(dep);
  }
  return seen;
}

function pageJs(relHtml: string) {
  const html = readFileSync(join(dist, relHtml), 'utf8');
  const direct = [...new Set([...html.matchAll(/_astro\/([^"'\s]+\.js)/g)].map((m) => m[1]!))];
  const files = closure(direct);
  const external = [...files].reduce((sum, f) => sum + gzBytes(readFileSync(join(astroDir, f))), 0);
  const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].reduce(
    (sum, m) => sum + gzBytes(m[1]!),
    0,
  );
  return { files, external, inline, total: external + inline };
}

test('routes without Svelte islands stay tiny and ship no island runtime', () => {
  const staticPages = [
    'index.html',
    'ddd/index.html',
    'ddd/cheat-sheet/index.html',
    'ddd/faq/index.html',
    'event-storming/index.html',
    'use-case-2/index.html',
    'use-case-2/cheat-sheet/index.html',
    '404.html',
  ];
  for (const rel of staticPages) {
    const { files, total } = pageJs(rel);
    expect(
      [...files].some((f) => /^client\./.test(f)),
      `${rel} has no Svelte runtime`,
    ).toBe(false);
    expect(total, `${rel} total JS (${(total / KB).toFixed(1)} KiB gz)`).toBeLessThanOrEqual(5 * KB);
  }

  for (const rel of [
    'event-storming/board/index.html',
    'event-storming/story/index.html',
    'event-storming/deck/index.html',
    'event-storming/deck/presenter/index.html',
    'ddd/deck/presenter/index.html',
    'use-case-2/story/index.html',
    'use-case-2/deck/index.html',
    'use-case-2/deck/presenter/index.html',
    'use-case-2/explorer/index.html',
  ]) {
    const { files, total } = pageJs(rel);
    expect(
      [...files].some((f) => /^client\./.test(f)),
      `${rel} has no Svelte runtime`,
    ).toBe(false);
    expect(total, `${rel} total JS (${(total / KB).toFixed(1)} KiB gz)`).toBeLessThanOrEqual(10 * KB);
  }
});

test('routes with islands stay within their gzipped JS budgets', () => {
  const budgets: [string, number][] = [
    ['ddd/glossary/index.html', 40 * KB],
    ['ddd/contexts/index.html', 45 * KB],
    ['ddd/story/index.html', 50 * KB],
    ['ddd/deck/index.html', 60 * KB],
  ];
  for (const [rel, max] of budgets) {
    const { total } = pageJs(rel);
    expect(total, `${rel} total JS (${(total / KB).toFixed(1)} KiB gz)`).toBeLessThanOrEqual(max);
  }
});

test('every individual Svelte island stays well under the 30 KiB gzipped budget', () => {
  const jsFiles = readdirSync(astroDir).filter((f) => f.endsWith('.js') && statSync(join(astroDir, f)).isFile());
  const islands = jsFiles.filter((f) =>
    /^(AckDemo|ContextMap|EventTimeline|GodVessel|LensSwitcher|LifecycleGame|SameOrNew|SameWordExplorer|WhoOwnsQuiz)\./.test(
      f,
    ),
  );
  expect(islands.length).toBe(9);
  for (const file of islands) {
    const ownFiles = [...closure([file])].filter((f) => !/^client\./.test(f));
    const ownBytes = ownFiles.reduce((sum, f) => sum + gzBytes(readFileSync(join(astroDir, f))), 0);
    expect(ownBytes, `${file} own JS (${(ownBytes / KB).toFixed(1)} KiB gz)`).toBeLessThanOrEqual(15 * KB);
  }
});
