import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { hydrated } from './helpers';

const pages = [
  './',
  'ddd/',
  'ddd/story/',
  'ddd/deck/',
  'ddd/glossary/',
  'ddd/contexts/',
  'ddd/cheat-sheet/',
  'ddd/faq/',
  'event-storming/',
  'event-storming/story/',
  'event-storming/deck/',
  'event-storming/board/',
  'use-case-2/',
  'use-case-2/story/',
  'use-case-2/deck/',
  'use-case-2/explorer/',
  'use-case-2/cheat-sheet/',
];

for (const theme of ['reading', 'projector'] as const) {
  for (const route of pages) {
    test(`${route} passes axe (${theme} theme)`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem('hw-theme', t), theme);
      await page.goto(route, { waitUntil: 'networkidle' });
      await hydrated(page);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      const summary = results.violations.map((v) => `${v.id}: ${v.nodes.length} × ${v.nodes[0]?.target.join(' ')}`);
      expect(summary).toEqual([]);
    });
  }
}

// The styleguide is a dev-only route: it is in the build only with DEV_ROUTES=1 (`DEV_ROUTES=1 pnpm build`).
for (const theme of ['reading', 'projector'] as const) {
  test(`dev/styleguide passes axe (${theme} theme)`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem('hw-theme', t), theme);
    const res = await page.goto('dev/styleguide/', { waitUntil: 'networkidle' });
    test.skip(res?.status() === 404, 'dev routes are not in this build (build with DEV_ROUTES=1)');
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} × ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
  });
}

test('the skip link moves focus to the main content', async ({ page }) => {
  await page.goto('ddd/glossary/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
});

test('reduced motion: the God Vessel still breaks apart, without animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('ddd/story/#prologue-1');
  await hydrated(page);
  await page.getByRole('button', { name: 'Break it apart' }).click();
  await expect(page.getByRole('heading', { name: 'Track T-204' })).toBeVisible();
  await expect(page.getByText('status → which one?')).toBeVisible();
});
