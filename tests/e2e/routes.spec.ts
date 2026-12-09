import { expect, test } from '@playwright/test';
import { routes, watchErrors } from './helpers';

for (const route of routes) {
  test(`${route} loads without errors and works offline`, async ({ page, baseURL }) => {
    const errors = watchErrors(page);
    const external: string[] = [];
    const origin = new URL(baseURL!).origin;
    page.on('request', (r) => {
      if (!r.url().startsWith(origin) && !r.url().startsWith('data:') && !r.url().startsWith('blob:'))
        external.push(r.url());
    });
    await page.goto(route, { waitUntil: 'networkidle' });
    await expect(page.locator('h1').first()).toBeAttached();
    expect(errors()).toEqual([]);
    expect(external, 'no request leaves the site (offline-friendly)').toEqual([]);
  });
}

test('the fictional disclaimer is on every reading page', async ({ page }) => {
  for (const route of ['./', 'story/', 'glossary/', 'contexts/', 'event-storming/']) {
    await page.goto(route);
    await expect(page.getByText('Fictional case study.')).toBeVisible();
  }
});

test('unknown pages show the 404 page', async ({ page }) => {
  const res = await page.goto('does-not-exist/');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Lost at sea' })).toBeVisible();
});
