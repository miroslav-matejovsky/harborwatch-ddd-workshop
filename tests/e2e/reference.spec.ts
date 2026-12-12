import { expect, test } from '@playwright/test';

test('glossary filter narrows the list', async ({ page }) => {
  await page.goto('ddd/glossary/');
  const terms = page.locator('.term');
  const total = await terms.count();
  await page.getByLabel('Filter terms, events and concepts').fill('resolved');
  await expect(page.locator('[data-filter-status]')).toContainText('match');
  const visible = await page.locator('.term:not([hidden])').count();
  expect(visible).toBeGreaterThan(0);
  expect(visible).toBeLessThan(total);
});

test('same-word explorer switches definitions across contexts', async ({ page }) => {
  await page.goto('ddd/glossary/#same-word');
  const explorer = page.locator('[data-island="same-word"]');
  await explorer.scrollIntoViewIfNeeded();
  await page.waitForFunction(
    () => !document.querySelector('[data-island="same-word"] astro-island')?.hasAttribute('ssr'),
  );
  await explorer.getByText('“resolved”').click();
  await expect(explorer.locator('.lead')).toContainText(/“resolved” means/i);
  await expect(explorer).toContainText('Navigation Safety');
  await expect(explorer).toContainText('Incident Management');
});

test('the lens switcher works with the keyboard', async ({ page }) => {
  await page.goto('ddd/contexts/#lenses');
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

test('Who owns this? reveals the owning context and explanation', async ({ page }) => {
  await page.goto('ddd/contexts/#who-owns');
  const quiz = page.locator('[data-island="who-owns"]');
  await quiz.scrollIntoViewIfNeeded();
  await page.waitForFunction(
    () => !document.querySelector('[data-island="who-owns"] astro-island')?.hasAttribute('ssr'),
  );
  const firstRow = quiz.locator('.row').first();
  await firstRow.getByRole('button', { name: 'Show the owner' }).click();
  await expect(firstRow.locator('.answer')).toBeVisible();
});

test('interactive context map decodes abbreviations, toggles flow labels, and traces ripple impact', async ({
  page,
}) => {
  await page.goto('ddd/contexts/#map');
  const map = page.locator('[data-island="context-map"]');
  await map.scrollIntoViewIfNeeded();
  await page.waitForFunction(
    () => !document.querySelector('[data-island="context-map"] astro-island')?.hasAttribute('ssr'),
  );

  // Clicking an arrow pins its inspector and decodes abbreviations in plain language.
  await map.getByRole('button', { name: /Navigation Safety supplies Operational Visualization/ }).click();
  await expect(map.locator('.inspector-card')).toContainText('Open Host Service');
  await expect(map.locator('.inspector-card')).toContainText('Published Language');
  await expect(map.locator('.inspector-card')).toContainText('Conformist');
  await expect(map.locator('.inspector-card')).toContainText('Question for POs');

  // Switching to "What flows" replaces pattern codes on pills with business flow labels.
  await map.getByRole('button', { name: 'What flows' }).click();
  await expect(map.locator('.pill-text', { hasText: 'Warnings' })).toBeVisible();

  // Clicking a context node inspects it and lets the reader trace downstream ripple impact.
  await map.getByRole('button', { name: /^Sensor Observation \(/ }).click();
  await expect(map.locator('.inspector-card')).toContainText('Vessel Tracking');
  await map.getByRole('button', { name: /What if this changes/ }).click();
  await expect(map.locator('.inspector-card')).toContainText('2nd-hop ripple impact');
  await expect(map.locator('.inspector-card')).toContainText('Navigation Safety');
});

test('Event Storming board builds forwards and backwards and toggles disruptions and DDD lens', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('event-storming/board/');
  await page.waitForSelector('[data-es][data-ready]');
  const board = page.locator('[data-board]');
  const firstEvent = board.locator('.item.kind-event:not(.is-disruption)').first();
  const commands = board.locator('.item.kind-command');
  const prevBtn = page.getByRole('button', { name: 'Previous step' });
  const nextBtn = page.getByRole('button', { name: 'Next step' });

  await expect(board).toHaveAttribute('data-board-step', '1');
  await expect(board).not.toHaveAttribute('data-ddd-lens', '');
  await expect(firstEvent.locator('.sub')).toBeHidden();
  await expect(board.locator('.item.is-ddd-lens').first()).toBeHidden();
  await expect(prevBtn).toBeDisabled();
  await expect(commands.first()).toHaveClass(/is-hidden/);
  const scattered = await firstEvent.evaluate((el) => getComputedStyle(el).transform);

  // Step 1 → 2 → 3: events line up, then commands appear.
  await nextBtn.click();
  await expect(board).toHaveAttribute('data-board-step', '2');
  const ordered = await firstEvent.evaluate((el) => getComputedStyle(el).transform);
  expect(ordered).not.toBe(scattered);
  await expect(commands.first()).toHaveClass(/is-hidden/);

  await nextBtn.click();
  await expect(board).toHaveAttribute('data-board-step', '3');
  await expect(commands.first()).not.toHaveClass(/is-hidden/);

  // Step backwards by keyboard (3 → 2) and by button (2 → 1): commands hide, events scatter again.
  await nextBtn.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(board).toHaveAttribute('data-board-step', '2');
  await expect(commands.first()).toHaveClass(/is-hidden/);

  await prevBtn.click();
  await expect(board).toHaveAttribute('data-board-step', '1');
  await expect(prevBtn).toBeDisabled();
  const rescattered = await firstEvent.evaluate((el) => getComputedStyle(el).transform);
  expect(rescattered).toBe(scattered);

  // Disruptions toggle on and off.
  const toggle = page.getByLabel(/Show the disruptions/);
  await toggle.check();
  await expect(board).toHaveAttribute('data-disruption', '');
  await toggle.uncheck();
  await expect(board).not.toHaveAttribute('data-disruption', '');

  // DDD lens toggle shows and hides aggregates, candidate boundaries, and event context labels.
  const dddToggle = page.getByLabel(/Show DDD lens/);
  await dddToggle.check();
  await expect(board).toHaveAttribute('data-ddd-lens', '');
  await expect(firstEvent.locator('.sub')).toBeVisible();
  await dddToggle.uncheck();
  await expect(board).not.toHaveAttribute('data-ddd-lens', '');
  await expect(firstEvent.locator('.sub')).toBeHidden();
});

test('Event Storming hash loads land on the right board step and hot spot', async ({ page }) => {
  await page.goto('event-storming/board/#board-step-5');
  await page.waitForSelector('[data-es][data-ready]');
  const board = page.locator('[data-board]');
  await expect(board).toHaveAttribute('data-board-step', '5');
  await expect(page.locator('#board-step-5')).toHaveAttribute('data-active', '');
  await expect(board.locator('.item.kind-external').first()).not.toHaveClass(/is-hidden/);
  await expect(board.locator('.item.kind-hotspot').first()).toHaveClass(/is-hidden/);

  await page.goto('event-storming/board/#hotspot-7');
  await page.waitForSelector('[data-es][data-ready]');
  await expect(page.locator('#hotspot-7')).toBeVisible();
  await expect(board).toHaveAttribute('data-board-step', '7');
});

test('the cheat sheet prints on one A4 page', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'PDF printing is Chromium-only in Playwright');
  await page.goto('ddd/cheat-sheet/');
  await page.emulateMedia({ media: 'print' });
  const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true, printBackground: true });
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
  expect(pages).toBe(1);
});

test('the Use-Case 2.0 cheat sheet prints on one A4 page', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'PDF printing is Chromium-only in Playwright');
  await page.goto('use-case-2/cheat-sheet/');
  await page.emulateMedia({ media: 'print' });
  const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true, printBackground: true });
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
  expect(pages).toBe(1);
});

test('Use-Case 2.0 explorer switches views, traces UC-3 slices, toggles Scrum/Kanban and lenses', async ({ page }) => {
  await page.goto('use-case-2/explorer/');
  await page.waitForSelector('[data-uc-explorer][data-ready]');
  const explorer = page.locator('[data-uc-explorer]');

  // View 1: default UC-3 highlights its primary actor.
  await expect(page.locator('[data-actor-select="maritime-traffic-operator"]')).toHaveAttribute(
    'data-related',
    'primary',
  );

  // Clicking a use case highlights both its primary and secondary actors.
  await page.locator('[data-uc-select="uc-7"]').click();
  await expect(page.locator('[data-uc-detail="uc-7"]')).toBeVisible();
  await expect(page.locator('[data-actor-select="infrastructure-technician"]')).toHaveAttribute(
    'data-related',
    'primary',
  );
  await expect(page.locator('[data-actor-select="coastal-sensor"]')).toHaveAttribute('data-related', 'secondary');
  await expect(page.locator('[data-actor-select="surveillance-camera"]')).toHaveAttribute('data-related', 'secondary');
  await expect(page.locator('[data-actor-select="harbor-coordinator"]')).toHaveAttribute('data-dimmed', '');

  // Clicking an actor highlights its related use cases with primary/secondary roles and opens the actor inspector.
  await page.locator('[data-actor-select="coastal-sensor"]').click();
  await expect(page.locator('[data-actor-select="coastal-sensor"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-uc-select="uc-2"]')).toHaveAttribute('data-related', 'primary');
  await expect(page.locator('[data-uc-select="uc-7"]')).toHaveAttribute('data-related', 'secondary');
  await expect(page.locator('[data-uc-select="uc-1"]')).toHaveAttribute('data-dimmed', '');
  await expect(page.locator('[data-actor-detail="coastal-sensor"]')).toBeVisible();

  // Clicking a use case from the actor detail card selects it and shows the machine actor.
  await page.locator('[data-actor-detail="coastal-sensor"] [data-uc-jump="uc-2"]').click();
  await expect(page.locator('[data-uc-detail="uc-2"]')).toBeVisible();
  await expect(page.locator('[data-uc-detail="uc-2"]')).toContainText('Coastal Sensor (CS-03)');
  await expect(page.locator('[data-actor-select="coastal-sensor"]')).toHaveAttribute('data-related', 'primary');

  // Optional Hot-Spot and DDD lenses toggle cleanly.
  const hsToggle = page.getByLabel('Show Event Storming hot spots');
  const dddToggle = page.getByLabel('Show DDD contexts');
  await expect(explorer).not.toHaveAttribute('data-hotspot-lens', '');
  await hsToggle.check();
  await expect(explorer).toHaveAttribute('data-hotspot-lens', '');
  await dddToggle.check();
  await expect(explorer).toHaveAttribute('data-ddd-lens', '');
  await hsToggle.uncheck();
  await dddToggle.uncheck();

  // Keyboard tab switch to View 2 (UC-3 Flow & Slice Tracer).
  const mapTab = page.getByRole('tab', { name: /1\. Big-Picture Map/ });
  await mapTab.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: /2\. UC-3 Flow & Slice Tracer/ })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(page.locator('[data-uc-state-summary]')).toHaveText('Simplest Story Fulfilled');

  // Selecting Slice 3.4 cumulatively advances UC-3 to Sufficient Stories Fulfilled.
  await page.locator('[data-slice-select="slice-3-4"]').click();
  await expect(page.locator('[data-uc-state-summary]')).toHaveText('Sufficient Stories Fulfilled');
  await expect(page.locator('[data-flow-id="A3"]')).toHaveAttribute('data-covered', '');

  // Selecting Slice 3.7 cumulatively advances UC-3 to All Stories Fulfilled.
  await page.locator('[data-slice-select="slice-3-7"]').click();
  await expect(page.locator('[data-uc-state-summary]')).toHaveText('All Stories Fulfilled');

  // Switch to View 3 (Delivery View) and toggle Kanban.
  await page.getByRole('tab', { name: /3\. Delivery View/ }).click();
  await expect(page.locator('[data-delivery-panel="increments"]')).toBeVisible();
  await page.getByRole('button', { name: 'Kanban Slice Flow' }).click();
  await expect(page.locator('[data-delivery-panel="kanban"]')).toBeVisible();
});

test('Use-Case 2.0 explorer hash loads open the matching view and target', async ({ page }) => {
  await page.goto('use-case-2/explorer/#uc-3');
  await page.waitForSelector('[data-uc-explorer][data-ready]');
  await expect(page.locator('[data-uc-explorer]')).toHaveAttribute('data-active-view', 'map');
  await expect(page.locator('[data-uc-detail="uc-3"]')).toBeVisible();

  await page.goto('use-case-2/explorer/#slice-3-1');
  await page.waitForSelector('[data-uc-explorer][data-ready]');
  await expect(page.locator('[data-uc-explorer]')).toHaveAttribute('data-active-view', 'tracer');
  await expect(page.locator('[data-slice-card="slice-3-1"]')).toBeVisible();

  await page.goto('use-case-2/explorer/#delivery');
  await page.waitForSelector('[data-uc-explorer][data-ready]');
  await expect(page.locator('[data-uc-explorer]')).toHaveAttribute('data-active-view', 'delivery');
});
