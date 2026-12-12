import { expect, test } from '@playwright/test';

test.describe('story', () => {
  test('a step hash lands on the step and sets the scene', async ({ page }) => {
    await page.goto('ddd/story/#act-2-track');
    await page.waitForSelector('[data-story][data-ready]');
    await expect(page.locator('#act-2-track')).toHaveAttribute('data-active', '');
    await expect(page.locator('[data-story-scene] [data-vessel-label]')).toHaveText('Track T-204');
    await expect(page.locator('[data-story-lens]')).toContainText('Vessel Tracking');
    // The rail shows the events that have happened so far, and no later ones.
    const rail = page.locator('[data-story-scene] [data-event-rail]');
    await expect(rail.locator('.item:not(.is-future)')).toHaveCount(3);
  });

  test('stepper mode moves one step at a time with the clicker keys', async ({ page }) => {
    await page.goto('ddd/story/?stepper=1#act-3-policy');
    await page.waitForSelector('[data-story][data-ready]');
    await page.keyboard.press('PageDown');
    await expect(page).toHaveURL(/#act-3-visualization$/);
    await page.keyboard.press('PageUp');
    await expect(page).toHaveURL(/#act-3-policy$/);
  });

  test('every deck "See it in the story" link lands on an existing step', async ({ page }) => {
    await page.goto('ddd/deck/');
    const hrefs = await page
      .locator('[data-story-link]')
      .evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).hash));
    await page.goto('ddd/story/');
    for (const hash of new Set(hrefs)) await expect(page.locator(hash)).toHaveAttribute('data-step', '');
  });

  test('the second acknowledgment bounces', async ({ page }) => {
    await page.goto('ddd/story/#act-3-ack');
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

  test('Same or new? records a vote and reveals the business consequences', async ({ page }) => {
    await page.goto('ddd/story/#act-2-same-or-new');
    const island = page.locator('[data-island="same-or-new"]');
    await island.scrollIntoViewIfNeeded();
    await page.waitForFunction(
      () => !document.querySelector('[data-island="same-or-new"] astro-island')?.hasAttribute('ssr'),
    );
    const sameBtn = island.getByRole('button', { name: 'Same' }).first();
    await sameBtn.click();
    await expect(sameBtn).toHaveAttribute('aria-pressed', 'true');
    await island.getByRole('button', { name: 'What it affects' }).first().click();
    await expect(island.getByRole('button', { name: 'Hide' }).first()).toHaveAttribute('aria-expanded', 'true');
    await expect(island.getByText(/no right answer here/i).first()).toBeVisible();
  });
});

test.describe('event storming story', () => {
  test('a step hash lands on the step and drives the board without enabling DDD lens', async ({ page }) => {
    await page.goto('event-storming/story/#es-act-2-timeline');
    await page.waitForSelector('[data-es-story][data-ready]');
    await expect(page.locator('#es-act-2-timeline')).toHaveAttribute('data-active', '');
    await expect(page.locator('[data-board]')).toHaveAttribute('data-board-step', '2');
    await expect(page.locator('[data-board]')).not.toHaveAttribute('data-ddd-lens', '');

    await page.goto('event-storming/story/#es-epilogue-ddd-lens');
    await page.waitForSelector('[data-es-story][data-ready]');
    await expect(page.locator('[data-board]')).toHaveAttribute('data-board-step', '7');
    await expect(page.locator('[data-board]')).toHaveAttribute('data-ddd-lens', '');
  });

  test('stepper mode activates disruptions and steps with clicker keys', async ({ page }) => {
    await page.goto('event-storming/story/?stepper=1#es-act-4-disruptions');
    await page.waitForSelector('[data-es-story][data-ready]');
    await expect(page.locator('[data-board]')).toHaveAttribute('data-disruption', '');
    await page.keyboard.press('PageDown');
    await expect(page).toHaveURL(/#es-act-5-hotspots$/);
    await page.keyboard.press('PageUp');
    await expect(page).toHaveURL(/#es-act-4-disruptions$/);
  });

  test('every Event Storming deck "See it in the story" link lands on an existing step', async ({ page }) => {
    await page.goto('event-storming/deck/');
    const hrefs = await page
      .locator('[data-story-link]')
      .evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).hash));
    expect(hrefs.length).toBeGreaterThan(0);
    await page.goto('event-storming/story/');
    for (const hash of new Set(hrefs)) await expect(page.locator(hash)).toHaveAttribute('data-step', '');
  });

  test('renders a wide top-sticky board at readable zoom, toggles fit-all, and auto-pans per step', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('event-storming/story/#es-act-1-events');
    await page.waitForSelector('[data-es-story][data-ready]');

    const scene = page.locator('[data-story-scene]');
    const step = page.locator('#es-act-1-events');
    const board = page.locator('[data-board]');
    const scroll = page.locator('[data-board-scroll]');
    const fitToggle = page.getByRole('button', { name: 'Fit whole board' });

    // Wide board sits above the active story step.
    const sceneBox = await scene.boundingBox();
    const stepBox = await step.boundingBox();
    expect(sceneBox).not.toBeNull();
    expect(stepBox).not.toBeNull();
    expect(sceneBox!.width).toBeGreaterThan(1000);
    expect(stepBox!.y).toBeGreaterThanOrEqual(sceneBox!.y + sceneBox!.height - 2);

    // Readable zoom by default; Fit whole board scales the full wall into view.
    await expect(fitToggle).toHaveAttribute('aria-pressed', 'false');
    const readableFit = await board.evaluate((el) => Number(el.style.getPropertyValue('--fit')));
    expect(readableFit).toBeCloseTo(0.85, 2);

    await fitToggle.click();
    await expect(fitToggle).toHaveAttribute('aria-pressed', 'true');
    const fitAllScale = await board.evaluate((el) => Number(el.style.getPropertyValue('--fit')));
    expect(fitAllScale).toBeLessThan(0.6);
    expect(await scroll.evaluate((el) => el.scrollLeft)).toBe(0);

    // Turning Fit whole board back off restores readable zoom.
    await fitToggle.click();
    await expect(fitToggle).toHaveAttribute('aria-pressed', 'false');
    expect(await board.evaluate((el) => Number(el.style.getPropertyValue('--fit')))).toBeCloseTo(0.85, 2);

    // Auto-pan follows focusCol from timeline start to pivotal end, and focusRow down to disruptions.
    await page.goto('event-storming/story/#es-act-2-timeline');
    await page.waitForSelector('[data-es-story][data-ready]');
    const leftAtStart = await scroll.evaluate((el) => el.scrollLeft);

    await page.goto('event-storming/story/#es-act-2-pivotal');
    await page.waitForSelector('[data-es-story][data-ready]');
    const leftAtEnd = await scroll.evaluate((el) => el.scrollLeft);
    expect(leftAtEnd).toBeGreaterThan(leftAtStart + 400);

    await page.goto('event-storming/story/#es-act-4-disruptions');
    await page.waitForSelector('[data-es-story][data-ready]');
    const topAtDisruptions = await scroll.evaluate((el) => el.scrollTop);
    expect(topAtDisruptions).toBeGreaterThan(100);
  });
});

test.describe('use-case 2.0 story', () => {
  test('a step hash lands on the step and updates the sticky scene', async ({ page }) => {
    await page.goto('use-case-2/story/#uc-act-3-slices');
    await page.waitForSelector('[data-uc-story][data-ready]');
    await expect(page.locator('#uc-act-3-slices')).toHaveAttribute('data-active', '');
    await expect(page.locator('[data-uc-scene]')).toHaveAttribute('data-active-scene', 'slices');
  });

  test('stepper mode moves one step at a time with clicker keys', async ({ page }) => {
    await page.goto('use-case-2/story/?stepper=1#uc-act-4-increments');
    await page.waitForSelector('[data-uc-story][data-ready]');
    await expect(page.locator('[data-uc-scene]')).toHaveAttribute('data-active-scene', 'increments');
    await page.keyboard.press('PageDown');
    await expect(page).toHaveURL(/#uc-act-4-release$/);
    await page.keyboard.press('PageDown');
    await expect(page).toHaveURL(/#uc-act-4-kanban$/);
    await expect(page.locator('[data-uc-scene]')).toHaveAttribute('data-active-scene', 'kanban');
    await page.keyboard.press('PageUp');
    await expect(page).toHaveURL(/#uc-act-4-release$/);
  });

  test('every Use-Case 2.0 deck "See it in the story" link lands on an existing step', async ({ page }) => {
    await page.goto('use-case-2/deck/');
    const hrefs = await page
      .locator('[data-story-link]')
      .evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).hash));
    expect(hrefs.length).toBeGreaterThan(0);
    await page.goto('use-case-2/story/');
    for (const hash of new Set(hrefs)) await expect(page.locator(hash)).toHaveAttribute('data-step', '');
  });
});
