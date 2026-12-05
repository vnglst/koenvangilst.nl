import { expect, test } from '@playwright/test';

test.describe('site shell', () => {
  test('homepage exposes the core navigation and recent articles', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/Koen van Gilst/i);
    await expect(page.getByRole('heading', { level: 1, name: 'Koen van Gilst' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: /main navigation/i })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Lab' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Photography' })).toBeVisible();
    await expect(page.getByText('Recent articles')).toBeVisible();
    await expect(page.locator('main section ul li a').first()).toBeVisible();
  });

  test('unknown routes render the not found page', async ({ page }) => {
    const response = await page.goto('/this-route-does-not-exist-ever');

    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: /404 - Not found/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /return home/i })).toBeVisible();
  });
});

for (const width of [390, 1440]) {
  test(`main navigation connects About, Articles, Lab, Photography and Talks at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.locator('main')).toContainText("I'm a software engineer with a philosophy degree");
    await page.locator('.recent-entry a').first().click();
    await expect(page.locator('.article-body')).not.toBeEmpty();
    for (const [label, destination, heading] of [
      ['Articles', '/articles', 'Articles'],
      ['Lab', '/lab', 'Lab'],
      ['Photography', '/photography', 'Photography'],
      ['Talks', '/talks', 'Talks'],
      ['About', '/', 'Koen van Gilst']
    ]) {
      if (width < 768) await page.getByRole('button', { name: 'Open navigation' }).click();
      const navigation = page.getByRole('navigation', { name: 'Main navigation', includeHidden: true });
      await navigation.getByRole('link', { name: label, exact: true }).click();
      await expect(page).toHaveURL(new URL(destination, page.url()).href);
      await expect(page.getByRole('heading', { level: 1, name: heading, exact: true })).toBeVisible();
      await expect(navigation.locator(`a[href="${destination}"]`)).toHaveAttribute('aria-current', 'page');
      if (width < 768) await expect(navigation).toBeHidden();
    }
  });
}

for (const viewport of [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
  { width: 1280, height: 1400 },
  { width: 1920, height: 1200 }
]) {
  test(`the footer stays below the fold on short pages at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    // The shortest page as well: the footer stays below the fold however little content there is.
    await page.goto('/elsewhere');
    expect((await page.locator('.site-footer').boundingBox())!.y).toBeGreaterThanOrEqual(viewport.height);

    await page.goto('/');
    const footer = page.locator('.site-footer');
    expect((await footer.boundingBox())!.y).toBeGreaterThanOrEqual(viewport.height);
    await footer.scrollIntoViewIfNeeded();
    await expect(footer.getByRole('link', { name: 'RSS' })).toHaveAttribute('href', '/feed.xml');
    await expect(footer.getByRole('link', { name: 'Atom' })).toHaveAttribute('href', '/atom.xml');
    // Profiles have their own page, linked from the footer; Mastodon keeps rel="me" for verification.
    await footer.getByRole('link', { name: 'Elsewhere' }).click();
    await expect(page).toHaveURL(/\/elsewhere$/);
    await expect(page.getByRole('link', { name: '@vnglst@hachyderm.io' })).toHaveAttribute('rel', /\bme\b/);
  });
}
