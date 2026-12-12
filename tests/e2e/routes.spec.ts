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
  for (const route of [
    './',
    'ddd/',
    'ddd/story/',
    'ddd/glossary/',
    'ddd/contexts/',
    'event-storming/',
    'event-storming/story/',
    'event-storming/board/',
    'use-case-2/',
    'use-case-2/story/',
    'use-case-2/explorer/',
  ]) {
    await page.goto(route);
    await expect(page.getByText('Fictional case study.')).toBeVisible();
  }
});

test('approach navigation lists Use-Case 2.0, DDD, and Event Storming in order', async ({ page }) => {
  await page.goto('./');
  const labels = await page.getByRole('navigation', { name: 'Approaches' }).getByRole('link').allTextContents();
  expect(labels.map((label) => label.trim())).toEqual(['Overview', 'Use-Case 2.0', 'DDD', 'Event Storming']);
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
      ['./', 'Different product questions need different tools'],
      ['ddd/', 'One real world does not require one universal software model'],
      ['ddd/story/', 'The vessel that knew too much'],
      ['ddd/glossary/', 'Terms, and what they mean in each context'],
      ['ddd/contexts/', 'Bounded contexts'],
      ['event-storming/', 'Put the business story on a wall of stickies'],
      ['event-storming/story/', 'Put the story on the wall'],
      ['event-storming/board/', 'Event Storming: Port Vellmar, 09:14'],
      ['use-case-2/', 'See the big picture, deliver in thin slices'],
      ['use-case-2/story/', 'From 47 flat tickets to thin, testable slices'],
      ['use-case-2/explorer/', 'Use-Case & Slice Explorer'],
      ['use-case-2/cheat-sheet/', 'Six principles'],
      ['ddd/cheat-sheet/', 'Eight takeaways'],
      ['ddd/faq/', 'Questions Product Owners ask'],
    ] as const) {
      await page.goto(route);
      await expect(page.locator('html')).not.toHaveClass(/\bjs\b/);
      await expect(page.locator('h1').first()).toBeVisible();
      await expect(page.locator('body')).toContainText(text);
    }

    // Story: linear article with all acts readable and static SSR + noscript fallback present.
    await page.goto('ddd/story/');
    await expect(page.locator('.act')).toHaveCount(8);
    await expect(page.getByRole('region', { name: 'The universal Vessel card' })).toBeVisible();
    await expect(page.locator('[data-island="god-vessel"] noscript')).toBeAttached();

    // Event Storming story: all 7 acts and static board at step 7 visible without JS.
    await page.goto('event-storming/story/');
    await expect(page.locator('.act')).toHaveCount(7);
    await expect(page.locator('[data-board]')).toHaveAttribute('data-board-step', '7');

    // Event Storming: full board visible statically at step 7.
    await page.goto('event-storming/board/');
    await expect(page.locator('[data-board]')).toHaveAttribute('data-board-step', '7');
    await expect(page.locator('[data-board] .item.kind-command').first()).toBeVisible();

    // Use-Case 2.0 story: all 7 acts visible without JavaScript.
    await page.goto('use-case-2/story/');
    await expect(page.locator('.act')).toHaveCount(7);

    // Use-Case 2.0 Explorer: all three views render linearly without JavaScript.
    await page.goto('use-case-2/explorer/');
    await expect(page.locator('#uc-panel-map')).toBeVisible();
    await expect(page.locator('#uc-panel-tracer')).toBeVisible();
    await expect(page.locator('#uc-panel-delivery')).toBeVisible();

    // Deck: slides render as one readable document instead of staying hidden.
    await page.goto('ddd/deck/');
    await expect(page.locator('html')).not.toHaveClass(/\bjs\b/);
    const visibleSlides = await page
      .locator('[data-slide]')
      .evaluateAll((els) => els.filter((el) => getComputedStyle(el).display !== 'none').length);
    expect(visibleSlides).toBeGreaterThan(30);
    await expect(page.locator('body')).toContainText('One real world does not require one universal software model');
    // Event Storming deck: slides render as one readable document without JavaScript.
    await page.goto('event-storming/deck/');
    await expect(page.locator('html')).not.toHaveClass(/\bjs\b/);
    const visibleEsSlides = await page
      .locator('[data-slide]')
      .evaluateAll((els) => els.filter((el) => getComputedStyle(el).display !== 'none').length);
    expect(visibleEsSlides).toBeGreaterThanOrEqual(20);
    await expect(page.locator('body')).toContainText('Event Storming for Product Owners');

    // Use-Case 2.0 deck: slides render as one readable document without JavaScript.
    await page.goto('use-case-2/deck/');
    await expect(page.locator('html')).not.toHaveClass(/\bjs\b/);
    const visibleUcSlides = await page
      .locator('[data-slide]')
      .evaluateAll((els) => els.filter((el) => getComputedStyle(el).display !== 'none').length);
    expect(visibleUcSlides).toBeGreaterThanOrEqual(20);
    await expect(page.locator('body')).toContainText('Use-Case 2.0 for Product Owners');
  });
});
