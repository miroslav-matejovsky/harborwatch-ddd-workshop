import { expect, test } from '@playwright/test';
import { watchErrors } from './helpers';

test.describe('deck', () => {
  test('keyboard and clicker keys move through fragments and slides', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('deck/');
    await page.waitForSelector('[data-deck][data-ready]');
    await expect(page).toHaveURL(/#title$/);
    await page.keyboard.press('PageDown');
    await expect(page).toHaveURL(/#how-we-work$/);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(page).toHaveURL(/#god-vessel$/);
    await page.keyboard.press('ArrowRight');
    await expect(page).toHaveURL(/#god-vessel\/1$/);
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await expect(page).toHaveURL(/#the-0914-question$/);
    await page.keyboard.press('End');
    await expect(page.locator('[data-slide][data-state="current"]')).toHaveAttribute('data-backup', '');
    expect(errors()).toEqual([]);
  });

  test('a hash opens the right slide and fragment', async ({ page }) => {
    await page.goto('deck/#ul-is-not/3');
    await page.waitForSelector('[data-deck][data-ready]');
    const slide = page.locator('#ul-is-not');
    await expect(slide).toHaveAttribute('data-state', 'current');
    await expect(slide.locator('[data-fragment-item][data-shown]')).toHaveCount(3);
  });

  test('the God Vessel breaks apart on its fragment', async ({ page }) => {
    await page.goto('deck/#god-vessel');
    await page.waitForSelector('[data-deck][data-ready]');
    const slide = page.locator('#god-vessel');
    await expect(slide.getByRole('region', { name: 'The universal Vessel card' })).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(slide.getByRole('heading', { name: 'Registered Vessel' })).toBeVisible();
  });

  test('the 90-minute variant adds the extended slides', async ({ page }) => {
    await page.goto('deck/');
    await page.waitForSelector('[data-deck][data-ready]');
    const sixty = await page.evaluate(() => window.__hwDeck!.slides().length);
    await page.goto('deck/?variant=90');
    await page.waitForSelector('[data-deck][data-ready]');
    const ninety = await page.evaluate(() => window.__hwDeck!.slides().map((s) => s.id));
    expect(ninety.length).toBeGreaterThan(sixty);
    expect(ninety).toContain('context-map-patterns');
  });

  test('overview, blank screen and help', async ({ page }) => {
    await page.goto('deck/');
    await page.waitForSelector('[data-deck][data-ready]');
    await page.keyboard.press('o');
    await expect(page.locator('[data-deck]')).toHaveAttribute('data-overview', '');
    await page.locator('#context-map').click();
    await expect(page.locator('#context-map')).toHaveAttribute('data-state', 'current');
    await page.keyboard.press('b');
    await expect(page.locator('[data-deck]')).toHaveAttribute('data-blank', '');
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-deck]')).not.toHaveAttribute('data-blank', '');
    await page.keyboard.press('?');
    await expect(page.getByRole('dialog', { name: 'Deck shortcuts' })).toBeVisible();
  });

  test('presenter view and audience stay in sync, in both directions', async ({ context, baseURL }) => {
    const audience = await context.newPage();
    await audience.goto(new URL('deck/', baseURL).href);
    await audience.waitForSelector('[data-deck][data-ready]');
    const presenter = await context.newPage();
    const errors = watchErrors(presenter);
    await presenter.goto(new URL('deck/presenter/', baseURL).href);
    await presenter.waitForSelector('[data-presenter][data-ready]');
    await presenter.keyboard.press('PageDown');
    await expect(audience).toHaveURL(/#how-we-work$/);
    await expect(presenter.locator('[data-notes-panel]')).toContainText('parking lot');
    await audience.keyboard.press('PageDown');
    await expect(presenter).toHaveURL(/#the-0914-question$/);
    await expect(presenter.locator('[data-cue]')).toContainText('Planned');
    expect(errors()).toEqual([]);
  });
});
