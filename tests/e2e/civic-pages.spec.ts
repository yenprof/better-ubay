import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { isCebuanoCopyReviewed } from '../../src/i18n/messages';

const englishRoutes = [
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

function cebuanoRoute(route: string) {
  return route === '/' ? '/ceb' : `/ceb${route}`;
}

const routes = englishRoutes.flatMap(route => [
  route,
  cebuanoRoute(route),
]);

test('all public routes respond and preserve mobile width', async ({ page }) => {
  for (const route of routes) {
    await page.goto(route);
    await expect(page.locator('body')).toBeVisible();

    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(360);
  }
});

test('localized routes set html lang, titles, and hreflang alternates', async ({
  page,
}) => {
  await page.goto('/about');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveTitle('About | Better Ubay');
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
    'href',
    /^https?:\/\/[^/]+\/about$/
  );
  await expect(page.locator('link[rel="alternate"][hreflang="ceb"]')).toHaveAttribute(
    'href',
    /^https?:\/\/[^/]+\/ceb\/about$/
  );
  await expect(
    page.locator('link[rel="alternate"][hreflang="x-default"]')
  ).toHaveAttribute('href', /^https?:\/\/[^/]+\/about$/);

  await page.goto('/ceb/about');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ceb');
  await expect(page).toHaveTitle('Mahitungod | Better Ubay');
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
    'href',
    /^https?:\/\/[^/]+\/about$/
  );
  await expect(page.locator('link[rel="alternate"][hreflang="ceb"]')).toHaveAttribute(
    'href',
    /^https?:\/\/[^/]+\/ceb\/about$/
  );
  await expect(
    page.locator('link[rel="alternate"][hreflang="x-default"]')
  ).toHaveAttribute('href', /^https?:\/\/[^/]+\/about$/);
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

test('unknown Cebuano barangay detail links back to the localized route', async ({
  page,
}) => {
  await page.goto('/ceb/barangays/fake-not-published');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ceb');
  await expect(
    page.getByRole('heading', { name: 'Wala magamit ang napamatud-ang barangay' })
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Balik sa mga barangay' })
  ).toHaveAttribute('href', '/ceb/barangays');
});

test('unknown Cebuano route renders localized not-found chrome', async ({
  page,
}) => {
  await page.goto('/ceb/not-a-real-page');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ceb');
  await expect(
    page.getByRole('heading', { name: 'Wala makita ang panid' })
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Balik sa pangunang panid' })
  ).toHaveAttribute('href', '/ceb');
});

test('Cebuano routes render drafted Cebuano interface copy', async ({
  page,
}) => {
  await page.goto('/ceb');
  await expect(
    page.getByRole('link', { name: 'Mga serbisyo', exact: true }).first()
  ).toBeVisible();
  await expect(
    page.getByRole('complementary', { name: 'Impormasyon sa emerhensya' })
  ).toBeVisible();
  await expect(page.getByRole('contentinfo')).toContainText(
    'Gipadagan sa komunidad, dili opisyal nga site. Dili kini website sa gobyerno.'
  );

  await page.goto('/ceb/services');
  await expect(
    page.getByRole('heading', {
      name: 'Wala pa napamatud-ang giya sa serbisyo',
    })
  ).toBeVisible();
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
  await expect(
    page.getByRole('link', {
      name: 'Philippine Government eHotlines directory',
    })
  ).toHaveAttribute('href', 'https://ehotlines.e.gov.ph/');
  await expect(
    page.getByRole('link', {
      name: 'Philippine Information Agency (2025)',
    })
  ).toHaveAttribute(
    'href',
    'https://pia.gov.ph/news/arta-urges-citizens-to-assert-right-to-timely-transparent-government-services/'
  );
  await expect(page.getByText('Review pending').first()).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Candidate local and provincial contacts' })
  ).toHaveCount(0);
  await expect(page.getByText('0998 598 6436')).toHaveCount(0);
  await expect(page.getByText('0917 118 6347')).toHaveCount(0);
  await expect(page.getByText('0935 454 9264')).toHaveCount(0);
  await expect(
    page.getByText('Local contacts under verification')
  ).toBeVisible();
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
  await expect(links.nth(0)).toBeInViewport();
  await expect(links.nth(1)).toBeInViewport();

  const animationName = await page
    .locator('.emergency-track')
    .evaluate(element => getComputedStyle(element).animationName);
  expect(animationName).toBe('none');
  await expect(page.locator('.emergency-clone')).toBeHidden();
});

test('homepage search submits a query to the English and Cebuano indexes', async ({
  page,
}) => {
  for (const locale of ['en', 'ceb'] as const) {
    const home = locale === 'en' ? '/' : '/ceb';
    const searchPath = locale === 'en' ? '/search' : '/ceb/search';
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(home);

    const inputName =
      locale === 'en'
        ? 'Search pages and service guides'
        : 'Pangitaa ang mga panid ug giya sa serbisyo';
    const buttonName = locale === 'en' ? 'Search' : 'Pagpangita';
    const query = 'Ubay';
    const searchInput = page.getByRole('searchbox', { name: inputName });

    await expect(searchInput).toBeInViewport();
    await searchInput.fill(query);
    await page.getByRole('button', { name: buttonName }).click();
    await expect(page).toHaveURL(new RegExp(`${searchPath}\\?q=${query}$`));
    await expect(page.getByRole('searchbox', { name: inputName })).toHaveValue(
      query
    );
    const results = page.locator('.search-results a');
    await expect(results.first()).toBeVisible();
    const resultHrefs = await results.evaluateAll(links =>
      links.map(link => link.getAttribute('href') ?? '')
    );
    expect(resultHrefs.length).toBeGreaterThan(0);
    for (const href of resultHrefs) {
      expect(href).toMatch(
        locale === 'en' ? /^\/(?!ceb(?:\/|$))/ : /^\/ceb(?:\/|$)/
      );
    }
  }
});

test('homepage keeps tasks in the mobile viewport and shows the mark on desktop', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  await expect(page.getByRole('searchbox')).toBeInViewport();

  const tasks = page.locator('.hero-task');
  await expect(tasks).toHaveCount(4);
  for (const task of await tasks.all()) {
    await expect(task).toBeInViewport();
  }
  await expect(page.locator('.hero-mark')).toBeHidden();

  await page.goto('/ceb');
  await expect(page.getByRole('searchbox')).toBeInViewport();
  await expect(page.locator('.hero-task')).toHaveCount(4);
  for (const task of await page.locator('.hero-task').all()) {
    await expect(task).toBeInViewport();
  }
  await expect(page.locator('.emergency-strip')).toBeInViewport();

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await expect(page.locator('.hero-mark')).toBeVisible();
  const heading = await page.locator('.hero h1').boundingBox();
  const mark = await page.locator('.hero-mark').boundingBox();
  expect(heading).not.toBeNull();
  expect(mark).not.toBeNull();
  if (!heading || !mark) throw new Error('Desktop hero elements are missing');
  expect(mark.x).toBeGreaterThan(heading.x);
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
  const resultLink = page.getByRole('link', { name: 'Emergency Contacts' });
  await expect(resultLink).toBeVisible();
  await expect(resultLink).toHaveAttribute('href', '/emergency');

  await searchInput.fill('zzzzqqqxxyy');
  await expect(page.getByRole('status')).toContainText('No results found');
});

test('Cebuano navigation opens and searches the Cebuano index', async ({
  page,
}) => {
  await page.goto('/ceb');
  await expect(
    page.getByRole('link', { name: 'Mga serbisyo', exact: true }).first()
  ).toHaveAttribute('href', '/ceb/services');

  await page.getByRole('button', { name: 'Ablihi ang menu' }).click();
  await page.getByRole('link', { name: 'Pangita og tabang', exact: true }).click();
  await expect(page).toHaveURL(/\/ceb\/search$/);

  const searchInput = page.getByRole('searchbox', {
    name: 'Pangitaa ang mga panid ug giya sa serbisyo',
  });
  await expect(searchInput).toBeVisible();
  await searchInput.fill('Ubay');
  const resultLinks = page.locator('.search-results a');
  await expect(resultLinks.first()).toBeVisible();
  const hrefs = await resultLinks.evaluateAll(links =>
    links.map(link => link.getAttribute('href') ?? '')
  );
  expect(hrefs.length).toBeGreaterThan(0);
  for (const href of hrefs) {
    expect(href).toMatch(/^\/ceb(\/|$)/);
  }

  await searchInput.fill('zzzzqqqxxyy');
  await expect(page.getByRole('status')).toContainText(
    'Wala’y resulta nga nakit-an'
  );
});

test('language switcher follows human review status', async ({
  page,
}) => {
  const localReviewPreview =
    process.env.VITE_CEBUANO_REVIEW_PREVIEW === 'true';
  const expectedCount =
    isCebuanoCopyReviewed() || localReviewPreview ? 1 : 0;

  for (const route of ['/', '/ceb']) {
    await page.goto(route);
    const switchers = page.locator('.language-switcher');
    await expect(switchers).toHaveCount(expectedCount);
    if (expectedCount > 0) {
      await page.locator('.menu-button').click();
    }
    if (expectedCount > 0) await expect(switchers).toBeVisible();
    if (localReviewPreview && !isCebuanoCopyReviewed()) {
      await expect(switchers).toContainText('Draft - not reviewed');
    } else if (isCebuanoCopyReviewed()) {
      await expect(switchers).not.toContainText('Draft - not reviewed');
    }
  }
});

const accessibleEnglishRoutes = [
  '/',
  '/services',
  '/government',
  '/barangays',
  '/transparency',
  '/about',
  '/sources',
  '/search',
];

async function expectNoSeriousAxeViolations(page: Page, route: string) {
  await page.goto(route);
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter(
    violation =>
      violation.impact === 'serious' || violation.impact === 'critical'
  );
  expect(serious, `Serious accessibility violations at ${route}`).toEqual([]);
}

test('English public routes have no serious axe violations', async ({
  page,
}) => {
  for (const route of accessibleEnglishRoutes) {
    await expectNoSeriousAxeViolations(page, route);
  }
});

test('Cebuano public routes have no serious axe violations', async ({
  page,
}) => {
  for (const route of accessibleEnglishRoutes) {
    await expectNoSeriousAxeViolations(page, cebuanoRoute(route));
  }
});
