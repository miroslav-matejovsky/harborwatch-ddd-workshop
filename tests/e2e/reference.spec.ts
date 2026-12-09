import { expect, test } from '@playwright/test';

test('glossary filter narrows the list', async ({ page }) => {
  await page.goto('glossary/');
  const terms = page.locator('.term');
  const total = await terms.count();
  await page.getByLabel('Filter terms, events and concepts').fill('resolved');
  await expect(page.locator('[data-filter-status]')).toContainText('match');
  const visible = await page.locator('.term:not([hidden])').count();
  expect(visible).toBeGreaterThan(0);
  expect(visible).toBeLessThan(total);
});

test('the lens switcher works with the keyboard', async ({ page }) => {
  await page.goto('contexts/#lenses');
  const tabs = page.getByRole('tablist', { name: 'Contexts: choose a lens' });
  await tabs.scrollIntoViewIfNeeded();
  await page.waitForFunction(() =>
    [...document.querySelectorAll('[data-island="lens-switcher"] astro-island')].every((i) => !i.hasAttribute('ssr')),
  );
  await tabs.getByRole('tab', { name: 'Vessel Tracking' }).click();
  await expect(page.getByRole('tabpanel')).toContainText('Track T-204');
  await page.keyboard.press('ArrowRight');
  await expect(tabs.getByRole('tab', { selected: true })).toHaveText(/Navigation Safety/);
  await expect(page.getByRole('tabpanel')).toContainText('Monitored Vessel');
});

test('Event Storming board builds up and the disruptions toggle', async ({ page }) => {
  await page.goto('event-storming/');
  await page.waitForSelector('[data-es][data-ready]');
  const commands = page.locator('[data-board] .item.kind-command');
  await expect(commands.first()).toHaveClass(/is-hidden/);
  await page.getByRole('button', { name: 'Next step' }).click();
  await page.getByRole('button', { name: 'Next step' }).click();
  await expect(page.locator('[data-board]')).toHaveAttribute('data-board-step', '3');
  await expect(commands.first()).not.toHaveClass(/is-hidden/);
  await page.getByLabel(/Show the disruptions/).check();
  await expect(page.locator('[data-board]')).toHaveAttribute('data-disruption', '');
});

test('the cheat sheet prints on one A4 page', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'PDF printing is Chromium-only in Playwright');
  await page.goto('cheat-sheet/');
  await page.emulateMedia({ media: 'print' });
  const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true, printBackground: true });
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
  expect(pages).toBe(1);
});
