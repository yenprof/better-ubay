import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const routes = [
  '/',
  '/services',
  '/government',
  '/barangays',
  '/news',
  '/transparency',
  '/about',
  '/sources',
  '/corrections',
  '/privacy',
  '/accessibility',
  '/emergency',
  '/search',
];

test('all public routes respond and preserve mobile width', async ({ page }) => {
  for (const route of routes) {
    await page.goto(route);
    await expect(page.locator('body')).toBeVisible();

    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(360);
  }
});

test('services route exposes a safe empty state', async ({ page }) => {
  await page.goto('/services');
  await expect(
    page.getByRole('heading', { name: 'No verified service guides yet' })
  ).toBeVisible();
});

test('government route exposes safe empty office and official states', async ({
  page,
}) => {
  await page.goto('/government');
  await expect(
    page.getByRole('heading', { name: 'No verified offices yet' })
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'No verified officials yet' })
  ).toBeVisible();
});

test('barangays route exposes a safe empty state', async ({ page }) => {
  await page.goto('/barangays');
  await expect(
    page.getByRole('heading', { name: 'No verified barangays yet' })
  ).toBeVisible();
});

test('unknown barangay detail fails safely', async ({ page }) => {
  await page.goto('/barangays/fake-not-published');
  await expect(
    page.getByRole('heading', { name: 'Verified barangay unavailable' })
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Return to barangays' })
  ).toHaveAttribute('href', '/barangays');
});

test('transparency route exposes a safe empty state', async ({ page }) => {
  await page.goto('/transparency');
  await expect(
    page.getByRole('heading', { name: 'No verified public documents yet' })
  ).toBeVisible();
});

test('unknown document detail fails safely', async ({ page }) => {
  await page.goto('/transparency/fake-not-published');
  await expect(
    page.getByRole('heading', { name: 'Verified document unavailable' })
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Return to transparency' })
  ).toHaveAttribute('href', '/transparency');
});

test('footer shows unofficial status, cost, and source link', async ({
  page,
}) => {
  await page.goto('/');
  const footer = page.getByRole('contentinfo');

  await expect(footer).toContainText(
    'Community-run, unofficial site. Not a government website.'
  );
  await expect(footer).toContainText('Cost to the people of Ubay: ₱0');

  const githubLink = footer.getByRole('link', {
    name: 'Open source (CC0) on GitHub',
  });
  await expect(githubLink).toHaveAttribute(
    'href',
    'https://github.com/yenprof/better-ubay'
  );
  await expect(githubLink).toHaveAttribute('target', '_blank');
});

test('emergency route exposes only safe national numbers', async ({ page }) => {
  await page.goto('/emergency');
  await expect(page.getByRole('link', { name: 'Call 911' })).toHaveAttribute(
    'href',
    'tel:911'
  );
  await expect(page.getByRole('link', { name: 'Call 8888' })).toHaveAttribute(
    'href',
    'tel:8888'
  );
  await expect(page.getByText('Not yet verified')).toBeVisible();
});

test('emergency strip shares the verified numbers and stays static on mobile', async ({
  page,
}) => {
  await page.goto('/');
  const strip = page.getByRole('complementary', {
    name: 'Emergency information',
  });
  const links = strip.getByRole('link');

  await expect(links).toHaveCount(2);
  await expect(links.nth(0)).toHaveAttribute('href', 'tel:911');
  await expect(links.nth(1)).toHaveAttribute('href', 'tel:8888');

  const animationName = await page
    .locator('.emergency-track')
    .evaluate(element => getComputedStyle(element).animationName);
  expect(animationName).toBe('none');
  await expect(page.locator('.emergency-clone')).toBeHidden();
});

test('find help opens search and finds indexed pages', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.getByRole('link', { name: 'Find help', exact: true }).click();
  await expect(page).toHaveURL(/\/search$/);

  const searchInput = page.getByRole('searchbox', {
    name: 'Search pages and service guides',
  });
  await expect(searchInput).toBeVisible();
  await searchInput.fill('emergency');
  await expect(
    page.getByRole('link', { name: 'Emergency Contacts' })
  ).toBeVisible();

  await searchInput.fill('zzzzqqqxxyy');
  await expect(page.getByRole('status')).toContainText('No results found');
});

test('public routes have no serious axe violations', async ({ page }) => {
  for (const route of [
    '/',
    '/services',
    '/government',
    '/barangays',
    '/transparency',
    '/about',
    '/sources',
    '/search',
  ]) {
    await page.goto(route);
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter(
      violation =>
        violation.impact === 'serious' || violation.impact === 'critical'
    );
    expect(
      serious,
      `Serious accessibility violations at ${route}`
    ).toEqual([]);
  }
});
