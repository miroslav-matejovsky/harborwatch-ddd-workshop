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

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('story, deck and reference pages remain readable without JavaScript', async ({ page }) => {
    for (const [route, text] of [
      ['./', 'One real world does not require one universal software model'],
      ['story/', 'The vessel that knew too much'],
      ['glossary/', 'Terms, and what they mean in each context'],
      ['contexts/', 'Bounded contexts'],
      ['event-storming/', 'Event Storming: Port Vellmar, 09:14'],
      ['cheat-sheet/', 'Eight takeaways'],
      ['faq/', 'Questions Product Owners ask'],
    ] as const) {
      await page.goto(route);
      await expect(page.locator('html')).not.toHaveClass(/\bjs\b/);
      await expect(page.locator('h1').first()).toBeVisible();
      await expect(page.locator('body')).toContainText(text);
    }

    // Story: linear article with all acts readable and static SSR + noscript fallback present.
    await page.goto('story/');
    await expect(page.locator('.act')).toHaveCount(8);
    await expect(page.getByRole('region', { name: 'The universal Vessel card' })).toBeVisible();
    await expect(page.locator('[data-island="god-vessel"] noscript')).toBeAttached();

    // Event Storming: full board visible statically at step 8.
    await page.goto('event-storming/');
    await expect(page.locator('[data-board]')).toHaveAttribute('data-board-step', '8');
    await expect(page.locator('[data-board] .item.kind-command').first()).toBeVisible();

    // Deck: slides render as one readable document instead of staying hidden.
    await page.goto('deck/');
    await expect(page.locator('html')).not.toHaveClass(/\bjs\b/);
    const visibleSlides = await page
      .locator('[data-slide]')
      .evaluateAll((els) => els.filter((el) => getComputedStyle(el).display !== 'none').length);
    expect(visibleSlides).toBeGreaterThan(30);
    await expect(page.locator('body')).toContainText('One real world does not require one universal software model');
  });
});
