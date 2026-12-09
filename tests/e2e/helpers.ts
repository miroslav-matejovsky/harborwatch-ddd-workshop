import type { Page } from '@playwright/test';

export const routes = [
  './',
  'story/',
  'deck/',
  'deck/presenter/',
  'glossary/',
  'contexts/',
  'event-storming/',
  'cheat-sheet/',
  'faq/',
];

/** Collects console errors and page errors; call `errors()` at the end of a test. */
export function watchErrors(page: Page) {
  const list: string[] = [];
  page.on('pageerror', (e) => list.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') list.push(m.text());
  });
  return () => list;
}

/** Waits until every island in the viewport has hydrated (islands load when visible). */
export async function hydrated(page: Page) {
  await page.waitForFunction(() =>
    [...document.querySelectorAll('astro-island')]
      .filter((i) => {
        const r = i.getBoundingClientRect();
        return r.bottom > 0 && r.top < window.innerHeight && r.width > 0;
      })
      .every((i) => !i.hasAttribute('ssr')),
  );
}
