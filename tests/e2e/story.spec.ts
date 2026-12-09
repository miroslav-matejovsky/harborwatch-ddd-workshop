import { expect, test } from '@playwright/test';

test.describe('story', () => {
  test('a step hash lands on the step and sets the scene', async ({ page }) => {
    await page.goto('story/#act-2-track');
    await page.waitForSelector('[data-story][data-ready]');
    await expect(page.locator('#act-2-track')).toHaveAttribute('data-active', '');
    await expect(page.locator('[data-story-scene] [data-vessel-label]')).toHaveText('Track T-204');
    await expect(page.locator('[data-story-lens]')).toContainText('Vessel Tracking');
    // The rail shows the events that have happened so far, and no later ones.
    const rail = page.locator('[data-story-scene] [data-event-rail]');
    await expect(rail.locator('.item:not(.is-future)')).toHaveCount(3);
  });

  test('stepper mode moves one step at a time with the clicker keys', async ({ page }) => {
    await page.goto('story/?stepper=1#act-3-policy');
    await page.waitForSelector('[data-story][data-ready]');
    await page.keyboard.press('PageDown');
    await expect(page).toHaveURL(/#act-3-visualization$/);
    await page.keyboard.press('PageUp');
    await expect(page).toHaveURL(/#act-3-policy$/);
  });

  test('every deck "See it in the story" link lands on an existing step', async ({ page }) => {
    await page.goto('deck/');
    const hrefs = await page
      .locator('[data-story-link]')
      .evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).hash));
    await page.goto('story/');
    for (const hash of new Set(hrefs)) await expect(page.locator(hash)).toHaveAttribute('data-step', '');
  });

  test('the second acknowledgment bounces', async ({ page }) => {
    await page.goto('story/#act-3-ack');
    const demo = page.locator('[data-island="ack-demo"]');
    await demo.scrollIntoViewIfNeeded();
    await page.waitForFunction(
      () => !document.querySelector('[data-island="ack-demo"] astro-island')?.hasAttribute('ssr'),
    );
    await demo.getByRole('button', { name: 'Operator A acknowledges' }).click();
    await demo.getByRole('button', { name: 'Operator B acknowledges' }).click();
    await expect(demo.getByText('Bounced')).toBeVisible();
    await expect(demo.getByText('NavigationWarningAcknowledged')).toHaveCount(1);
  });
});
