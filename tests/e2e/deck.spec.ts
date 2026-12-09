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

  test('the lifecycle game asks the room first and bounces a second acknowledgment', async ({ page }) => {
    await page.goto('deck/#agg-game');
    await page.waitForSelector('[data-deck][data-ready]');
    await page.waitForFunction(() => !document.querySelector('#agg-game astro-island')?.hasAttribute('ssr'));
    const slide = page.locator('#agg-game');
    await slide.getByRole('button', { name: 'Raise warning' }).click();
    await expect(slide.locator('#ask-prompt')).toBeVisible();
    await slide.getByRole('button', { name: 'Reveal' }).click();
    await expect(slide.locator('.log')).toContainText('NavigationWarningRaised');

    await slide.getByLabel('Ask the room first').uncheck();
    await slide.getByRole('button', { name: 'Acknowledge (Operator A)' }).click();
    await slide.getByRole('button', { name: 'Acknowledge (Operator B)' }).click();
    await expect(slide.locator('.log')).toContainText('Bounced: Acknowledge (Operator B)');
    await expect(slide.locator('.log .entry.event .name', { hasText: 'NavigationWarningAcknowledged' })).toHaveCount(1);
  });

  test('reduced motion in the deck disables slide animations without losing fragments or islands', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('deck/');
    await page.waitForSelector('[data-deck][data-ready]');
    const motion = await page.evaluate(() => {
      const slide = document.querySelector<HTMLElement>('[data-slide][data-state="current"]')!;
      return {
        animationName: getComputedStyle(slide).animationName,
        durationBase: getComputedStyle(document.documentElement).getPropertyValue('--duration-base').trim(),
      };
    });
    expect(motion.animationName).toBe('none');
    expect(motion.durationBase).toMatch(/^0m?s$/);

    await page.goto('deck/#god-vessel');
    await page.waitForSelector('[data-deck][data-ready]');
    await page.waitForFunction(() => !document.querySelector('#god-vessel astro-island')?.hasAttribute('ssr'));
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#god-vessel').getByRole('heading', { name: 'Registered Vessel' })).toBeVisible();

    await page.goto('deck/#ul-is-not/3');
    await page.waitForSelector('[data-deck][data-ready]');
    const shown = page.locator('#ul-is-not [data-fragment-item][data-shown]');
    await expect(shown).toHaveCount(3);
    await expect(shown.last()).toHaveCSS('opacity', '1');
  });

  test('no slide overflows its 1600×900 stage and the stage fits 1280×720 and 1920×1080', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('deck/?variant=90', { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-deck][data-ready]');
    await page.evaluate(() => document.fonts.ready);

    // Stage scales cleanly inside both common projector viewports without viewport scrollbars.
    for (const viewport of [
      { width: 1280, height: 720 },
      { width: 1920, height: 1080 },
    ]) {
      await page.setViewportSize(viewport);
      const fit = await page.evaluate(() => {
        const rect = document.querySelector('[data-stage]')!.getBoundingClientRect();
        return {
          left: rect.left,
          top: rect.top,
          right: rect.right,
          bottom: rect.bottom,
          vw: window.innerWidth,
          vh: window.innerHeight,
        };
      });
      expect(fit.left).toBeGreaterThanOrEqual(-1);
      expect(fit.top).toBeGreaterThanOrEqual(-1);
      expect(fit.right).toBeLessThanOrEqual(fit.vw + 1);
      expect(fit.bottom).toBeLessThanOrEqual(fit.vh + 1);
    }

    await page.setViewportSize({ width: 1280, height: 720 });
    const slides = await page.evaluate(() => window.__hwDeck!.slides());
    const overflows: string[] = [];
    for (let i = 0; i < slides.length; i++) {
      const s = slides[i]!;
      await page.evaluate(([idx, frag]) => window.__hwDeck!.go({ slide: idx, fragment: frag }), [
        i,
        s.fragments,
      ] as const);
      await page.waitForFunction(() =>
        [...document.querySelectorAll('[data-slide][data-state="current"] astro-island')].every(
          (el) => !el.hasAttribute('ssr'),
        ),
      );
      const box = await page.evaluate(() => {
        const el = document.querySelector<HTMLElement>('[data-slide][data-state="current"]')!;
        return {
          dy: el.scrollHeight - el.clientHeight,
          dx: el.scrollWidth - el.clientWidth,
        };
      });
      if (box.dy > 1 || box.dx > 1) overflows.push(`${s.id} (+${box.dx}px x, +${box.dy}px y)`);
    }
    expect(overflows, 'every slide fits inside 1600×900 without clipping').toEqual([]);
  });
});
