import { expect, test } from '@playwright/test';

async function getActiveThemeColor(page: import('@playwright/test').Page) {
  return page.evaluate(() => {
    const metas = [...document.querySelectorAll('meta[name="theme-color"]')];
    const active = metas.find((meta) => {
      const media = meta.getAttribute('media');
      return !media || window.matchMedia(media).matches;
    });
    return active?.getAttribute('content') ?? null;
  });
}

test.describe('mobile status bar background', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('tracks the site theme through scrolling, navigation and reload', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/articles');
    const edge = page.locator('.status-bar-background');
    await expect(edge).toHaveCSS('background-color', 'rgb(2, 6, 23)');

    await page.getByRole('button', { name: 'Switch to light mode' }).click();
    await expect(edge).toHaveCSS('background-color', 'rgb(255, 255, 255)');

    await page.evaluate(() => window.scrollTo(0, 500));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    const edgeCoverage = await edge.evaluate((element) => {
      const { top, bottom, left, right } = element.getBoundingClientRect();
      return { top, bottom, left, right, viewportWidth: window.visualViewport!.width };
    });
    expect(edgeCoverage.top).toBeLessThanOrEqual(0);
    expect(edgeCoverage.bottom).toBeGreaterThanOrEqual(5);
    expect(edgeCoverage.left).toBe(0);
    expect(edgeCoverage.right).toBeGreaterThanOrEqual(edgeCoverage.viewportWidth);
    await expect(edge).toHaveCSS('background-color', 'rgb(255, 255, 255)');

    await page.getByRole('button', { name: 'Open navigation' }).click();
    const documentBeforeNavigation = await page.evaluateHandle(() => document);
    await page
      .getByRole('navigation', { name: 'Main navigation' })
      .getByRole('link', { name: 'Lab', exact: true })
      .click();
    await expect(page).toHaveURL(/\/lab$/);
    expect(await page.evaluate((previous) => previous === document, documentBeforeNavigation)).toBe(true);
    await documentBeforeNavigation.dispose();
    await expect(edge).toHaveCSS('background-color', 'rgb(255, 255, 255)');

    await page.reload();
    await expect(edge).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'light only');
    await expect(page.locator('meta[name="theme-color"]')).toHaveCount(2);
    expect(await getActiveThemeColor(page)).toBe('#ffffff');
  });

  test('uses the system background before JavaScript runs', async ({ browser, viewport, isMobile, hasTouch }) => {
    const context = await browser.newContext({ viewport, isMobile, hasTouch, javaScriptEnabled: false });
    try {
      const page = await context.newPage();
      await page.emulateMedia({ colorScheme: 'light' });
      await page.goto('/');

      await expect(page.locator('meta[name="viewport"]')).toHaveAttribute('content', /viewport-fit=cover/);
      const edge = page.locator('.status-bar-background');
      await expect(edge).toHaveCSS('background-color', 'rgb(255, 255, 255)');
      await expect(edge).toHaveCSS('pointer-events', 'none');
      await expect(edge).toHaveCSS('position', 'fixed');
      expect((await edge.boundingBox())?.height).toBeGreaterThanOrEqual(5);

      await page.emulateMedia({ colorScheme: 'dark' });
      await expect(edge).toHaveCSS('background-color', 'rgb(2, 6, 23)');
    } finally {
      await context.close();
    }
  });
});

test('system preference is the default and explicit choices persist', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  await expect(page.locator('html')).not.toHaveClass(/light/);
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'light dark');
  expect(await getActiveThemeColor(page)).toBe('#ffffff');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'light dark');
  expect(await getActiveThemeColor(page)).toBe('#020617');
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(page.locator('html')).toHaveClass(/light/);
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'light only');
  expect(await getActiveThemeColor(page)).toBe('#ffffff');
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Lab', exact: true })
    .click();
  await expect(page).toHaveURL(/\/lab$/);
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'light only');
  expect(await getActiveThemeColor(page)).toBe('#ffffff');
  await page.reload();
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  await expect(page.locator('html')).toHaveClass(/light/);
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'light only');
  expect(await getActiveThemeColor(page)).toBe('#ffffff');
});

test('blocked browser storage preserves system defaults and working theme controls', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Storage is blocked', 'SecurityError');
      }
    });
  });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  expect(errors).toEqual([]);
});

test('system mode follows live changes until the user selects a theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Switch to dark mode' })).toBeVisible();
  await expect(page.locator('.theme-toggle svg circle')).toHaveCount(0);
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.getByRole('button', { name: 'Switch to light mode' })).toBeVisible();
  await expect(page.locator('.theme-toggle svg circle')).toHaveCount(1);
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  await expect(page.locator('html')).toHaveClass(/light/);
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'light only');
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.locator('html')).not.toHaveClass(/light/);
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'dark');
  expect(await getActiveThemeColor(page)).toBe('#020617');
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'dark');
  expect(await getActiveThemeColor(page)).toBe('#020617');
  await expect(page.getByRole('button', { name: 'Switch to light mode' })).toBeVisible();
});

test('color-scheme and system dark mode work before or without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'light dark');
    expect(await getActiveThemeColor(page)).toBe('#020617');
    await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(2, 6, 23)');
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(2, 6, 23)');
    await page.emulateMedia({ colorScheme: 'light' });
    expect(await getActiveThemeColor(page)).toBe('#ffffff');
    await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  } finally {
    await context.close();
  }
});

test('syntax highlighting follows the effective theme without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/articles/programming-typescript-reading-notes');

    const tokens = page.locator('.token.comment, .token.punctuation');
    await expect(page.locator('.token.comment').first()).toBeAttached();
    await expect(page.locator('.token.punctuation').first()).toBeAttached();
    const colors = () =>
      tokens.evaluateAll((elements) =>
        ['comment', 'punctuation'].map(
          (type) => getComputedStyle(elements.find((element) => element.classList.contains(type))!).color
        )
      );

    const systemDark = await colors();
    await page.emulateMedia({ colorScheme: 'light' });
    const systemLight = await colors();
    expect(systemDark[0]).not.toBe(systemLight[0]);
    expect(systemDark[1]).not.toBe(systemLight[1]);

    await page.evaluate(() => document.documentElement.classList.add('dark'));
    expect(await colors()).toEqual(systemDark);
    await page.evaluate(() => {
      document.documentElement.classList.replace('dark', 'light');
    });
    await page.emulateMedia({ colorScheme: 'dark' });
    expect(await colors()).toEqual(systemLight);
  } finally {
    await context.close();
  }
});
