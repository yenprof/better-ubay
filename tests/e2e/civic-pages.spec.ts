import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const transparentTile = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64'
);

async function stubMapTiles(page: Page) {
  await page.route(/tile\.openstreetmap\.org/, route =>
    route.fulfill({
      status: 200,
      contentType: 'image/png',
      body: transparentTile,
    })
  );
}

async function loadBarangayRecords() {
  const directory = join(process.cwd(), 'content/barangays');
  const files = (await readdir(directory)).filter(file =>
    file.endsWith('.json')
  );
  const records = await Promise.all(
    files.map(async file => {
      const record = JSON.parse(
        await readFile(join(directory, file), 'utf8')
      ) as Record<string, unknown>;
      if (
        typeof record.id !== 'string' ||
        typeof record.name !== 'string' ||
        typeof record.psgcCode !== 'string'
      ) {
        throw new Error(`Invalid barangay fixture ${file}`);
      }
      return {
        id: record.id,
        name: record.name,
        psgcCode: record.psgcCode,
      };
    })
  );
  return records.sort((first, second) => first.name.localeCompare(second.name));
}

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
  '/feedback-and-complaints',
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

async function waitForHydration(page: Page) {
  await expect(page.locator('html')).toHaveAttribute('data-hydrated', 'true');
}

test('site favicon uses the Better Ubay map mark', async ({ page }) => {
  await page.goto('/');

  const favicon = page.locator('link[rel="icon"]');
  await expect(favicon).toHaveAttribute('type', 'image/svg+xml');
  await expect(favicon).toHaveAttribute('href', '/better-ubay-mark.svg');

  const response = await page.request.get(
    new URL('/better-ubay-mark.svg', page.url()).toString()
  );
  expect(response.ok()).toBe(true);
  expect(response.headers()['content-type']).toContain('image/svg+xml');
});

test('all public routes respond and preserve mobile width', async ({ page }) => {
  for (const route of routes) {
    await page.goto(route);
    await expect(page.locator('body')).toBeVisible();

    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(360);
  }
});

test('key routes reflow at 180 CSS px without horizontal overflow', async ({
  page,
}) => {
  await page.setViewportSize({ width: 180, height: 800 });
  const reflowRoutes = [
    '/',
    '/government',
    '/barangays',
    '/news',
    '/emergency',
    '/search',
    '/ceb',
    '/ceb/government',
    '/ceb/barangays',
  ];

  for (const route of reflowRoutes) {
    await page.goto(route);
    await expect(page.locator('body')).toBeVisible();
    const width = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth,
    }));
    expect(width.scroll, `Horizontal overflow at ${route}`).toBeLessThanOrEqual(
      width.viewport
    );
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

test('services route groups draft services by office with counts, filters, and unverified labels', async ({
  page,
}) => {
  await page.goto('/services');
  await expect(
    page.getByRole('heading', { name: 'No verified service guides yet' })
  ).toHaveCount(0);
  await expect(page.locator('.service-office-group')).toHaveCount(21);
  await expect(page.locator('.service-list-item')).toHaveCount(117);

  const gsoGroup = page.locator('.service-office-group', {
    has: page.getByRole('heading', { name: 'General Services Office' }),
  });
  await expect(gsoGroup.locator('.service-office-count')).toHaveText(
    '1 service guide'
  );
  await expect(gsoGroup.locator('.service-list-item')).toHaveCount(1);
  await expect(gsoGroup.locator('.service-list-item')).toContainText(
    'Issuance of Office Supplies'
  );
  await expect(gsoGroup.locator('.service-list-item')).toContainText(
    'General services'
  );
  await expect(gsoGroup.locator('.status-badge-audience')).toHaveText(
    'LGU staff'
  );
  await expect(gsoGroup.locator('.service-list-item')).toContainText(
    'Not yet verified'
  );
  await expect(
    gsoGroup.getByRole('link', { name: 'General Services Office', exact: true })
  ).toHaveAttribute('href', '/government/offices/gso');

  const planningGroup = page.locator('.service-office-group', {
    has: page.getByRole('heading', {
      name: 'Municipal Planning and Development Office',
    }),
  });
  await expect(planningGroup.locator('.service-office-count')).toHaveText(
    '0 service guides'
  );
  await expect(planningGroup.locator('.service-list-item')).toHaveCount(0);
  await expect(planningGroup).toContainText(
    "No services listed in the Citizen's Charter"
  );

  const healthGroup = page.locator('.service-office-group', {
    has: page.getByRole('heading', { name: 'Municipal Health Officer' }),
  });
  await expect(healthGroup.locator('.service-office-count')).toHaveText(
    '29 service guides'
  );

  const searchInput = page.getByRole('searchbox', { name: 'Search services' });
  await searchInput.fill('delayed');
  await expect(page.locator('.service-list-item')).toHaveCount(3);
  await expect(page.locator('.service-office-group')).toHaveCount(1);
  await expect(page.locator('.service-office-group')).toContainText(
    'Office of the Municipal Civil Registrar'
  );
  await expect(page.locator('.service-office-count')).toHaveText(
    '3 service guides'
  );
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.locator('.service-list-item')).toHaveCount(117);
  await expect(page.locator('.service-office-group')).toHaveCount(21);

  await page.getByRole('button', { name: 'General services' }).click();
  await expect(page.locator('.service-list-item')).toHaveCount(1);
  await expect(page.locator('.service-office-group')).toHaveCount(1);
  await expect(page.locator('.service-list-item').first()).toContainText(
    'Issuance of Office Supplies'
  );
  await expect(page.locator('.service-office-count')).toHaveText(
    '1 service guide'
  );
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.locator('.service-list-item')).toHaveCount(117);
});

test('General Services Office service renders extended Charter details', async ({
  page,
}) => {
  await page.goto('/services/issuance-of-office-supplies');
  await expect(
    page.getByRole('heading', { name: 'Issuance of Office Supplies' })
  ).toBeVisible();
  await expect(page.locator('.service-guide-status')).toContainText(
    'Not yet verified'
  );
  await expect(page.locator('.service-key-facts')).toContainText('Classification');
  await expect(page.locator('.service-key-facts')).toContainText('Simple');
  await expect(page.locator('.service-key-facts')).toContainText(
    'Type of transaction'
  );
  await expect(page.locator('.service-key-facts')).toContainText(
    'G2G – Government to Government'
  );
  await expect(page.locator('.service-checklist li')).toHaveCount(2);
  await expect(page.locator('.service-steps > li')).toHaveCount(2);
  await expect(page.locator('.service-step-label')).toContainText([
    'Client action',
    'Agency action',
    'Client action',
    'Agency action',
  ]);
  await expect(page.locator('.service-agency-actions > li')).toHaveCount(4);
  await expect(page.locator('.service-steps')).toContainText(
    'Genevieve Resuena'
  );
  await expect(page.locator('.service-steps')).toContainText(
    'Rona Jeanelle B. Tanjay (GSO Head)'
  );
  await expect(page.locator('.service-key-facts')).toContainText(
    '45–55 minutes'
  );
  await expect(page.locator('.service-guide-footer')).toContainText(
    'Printed charter pp. 54–55'
  );
  await expect(page.locator('.service-guide-footer')).toContainText(
    'Needs office confirmation'
  );
});

test('service detail renders 6-section layout at 360px and 1280px without overflow', async ({
  page,
}) => {
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/services/birth-registration-timely');
    await expect(
      page.getByRole('heading', { name: 'Birth registration (timely)' })
    ).toBeVisible();
    await expect(page.locator('.service-breadcrumb')).toContainText('Services');
    await expect(page.locator('.service-breadcrumb')).toContainText(
      'Office of the Municipal Civil Registrar'
    );
    await expect(page.locator('.service-guide-status')).toContainText(
      'Not yet verified'
    );
    await expect(page.locator('.service-key-facts dt')).toHaveText([
      'Fee',
      'Processing time',
      'Where to go',
      'Office hours',
    ]);
    await expect(page.locator('.service-checklist li')).toHaveCount(4);
    await expect(page.locator('.service-steps li')).toHaveCount(5);
    await expect(page.locator('.service-fee-total')).toContainText(
      'Married or No Father – 100.00 & Not Married – 600.00'
    );
    await expect(page.locator('.service-guide-footer')).toContainText(
      'PDF pp. 99–101'
    );
    await expect(page.locator('.service-source-note')).toHaveCount(1);
    await expect(page.locator('.service-guide-footer')).toContainText(
      'Report a correction'
    );
    await expect(page.locator('main')).not.toContainText('Reviewed by');
    await expect(page.locator('main')).not.toContainText('Review cycle');

    const scrollWidth = await page.evaluate(
      () => document.documentElement.scrollWidth
    );
    expect(scrollWidth).toBeLessThanOrEqual(width);
  }
});

test('feedback and complaints page shows Charter guidance without a submission form', async ({
  page,
}) => {
  await page.goto('/feedback-and-complaints');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Feedback and complaints' })
  ).toBeVisible();
  await expect(page.locator('main')).toContainText(
    'Better Ubay is an unofficial, community-run portal.'
  );
  await expect(page.locator('main')).toContainText(
    'Ground Floor, Municipal Hall, Ubay, Bohol'
  );
  await expect(page.locator('main')).toContainText('Every Friday');
  await expect(page.locator('main')).toContainText('three (3) days');
  await expect(page.locator('main')).toContainText(
    'Name of the person being complained'
  );
  await expect(page.locator('main')).toContainText('Evidence');
  await expect(page.locator('main')).toContainText(
    "Citizen's Charter, Revised 2023 Edition — PDF pp. 173–174 (printed pp. 171–172)."
  );
  await expect(page.locator('.trust-page form')).toHaveCount(0);
  await expect(
    page.locator('main a[href="tel:09988682549"]')
  ).toHaveCount(2);
  await expect(
    page.locator('main a[href="tel:09171063466"]')
  ).toHaveCount(1);
  await expect(
    page.locator('main a[href="mailto:complaints@arta.gov.ph"]')
  ).toHaveCount(1);
  await expect(page.locator('main a[href="tel:84785093"]')).toHaveCount(1);
  await expect(page.locator('main a[href="tel:8888"]')).toHaveCount(1);
  await expect(page.locator('main a[href="tel:09088816565"]')).toHaveCount(1);
  await expect(
    page.getByRole('link', { name: 'Go to Corrections' })
  ).toHaveAttribute('href', '/corrections');

  await page.goto('/ceb/feedback-and-complaints');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Feedback ug mga reklamo' })
  ).toBeVisible();
  await expect(page.locator('main')).toContainText(
    'Ang Better Ubay usa ka dili opisyal nga portal'
  );
});

test('news topic labels do not lead to an unrelated government page', async ({
  page,
}) => {
  await page.goto('/news');
  await expect(
    page.getByText(
      'This page is not ready yet for news or the latest updates.'
    )
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Weather and disaster advisories' })
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: /Weather and disaster advisories/ })
  ).toHaveCount(0);
});

test('government route exposes listed draft offices and published officials', async ({
  page,
}) => {
  await page.goto('/government');
  await expect(
    page.getByRole('heading', { name: 'No verified offices yet' })
  ).toHaveCount(0);
  await expect(
    page.locator('section[aria-labelledby="offices-heading"] .directory-card')
  ).toHaveCount(21);
  await expect(
    page.getByRole('heading', { name: "Citizen's Charter office directory" })
  ).toBeVisible();
  await expect(
    page.getByRole('heading', {
      name: 'Additional offices and service sections',
    })
  ).toBeVisible();
  const secretaryCard = page.locator(
    'section[aria-labelledby="offices-heading"] .directory-card',
    { hasText: 'Office of the Secretary to the Sanggunian' }
  );
  await expect(secretaryCard).toContainText('2nd Floor, Municipal Hall');
  await expect(secretaryCard).not.toContainText('Not yet verified');
  await expect(
    page.locator('section[aria-labelledby="offices-heading"] .directory-card', {
      hasText: 'General Services Office',
    })
  ).toContainText('2nd Floor, Municipal Hall');
  await expect(
    page.locator('section[aria-labelledby="offices-heading"] .directory-card', {
      hasText: 'General Services Office',
    })
  ).not.toContainText('Not yet verified');
  await expect(
    page.locator('section[aria-labelledby="offices-heading"]')
  ).not.toContainText('Poblacion');
  await expect(
    page.locator('section[aria-labelledby="offices-heading"]')
  ).not.toContainText('Trinidad');
  await expect(
    page.locator('section[aria-labelledby="offices-heading"] .directory-card', {
      hasText: 'Office of the Business Permits and Licenses',
    })
  ).toContainText('Not yet verified');
  await expect(
    page.locator(
      'section[aria-labelledby="offices-heading"] a[href="/government/offices/bplo"]'
    )
  ).toBeVisible();
  await expect(
    page.locator('section[aria-labelledby="offices-heading"] .directory-card', {
      hasText: 'Public Employment Service Office (PESO)',
    })
  ).toContainText('Not yet verified');
  await expect(
    page.locator('section[aria-labelledby="offices-heading"] .directory-card', {
      hasText: 'Ubay Tourism Office',
    })
  ).toContainText('Not yet verified');
  await expect(
    page.getByRole('heading', { name: 'No verified officials yet' })
  ).toHaveCount(0);
  await expect(
    page.getByRole('heading', { name: 'Hon. Constantino H. Reyes' })
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Hon. Kim Geronimo B. Fuentes' })
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Reyes, Violeta Diangco' })
  ).toHaveCount(0);
  await expect(
    page.locator('.official-list-item').first().locator('time')
  ).toHaveText(['2026', '2028']);
  await expect(page.locator('.official-roster')).not.toContainText('2026-07-06');
  await expect(page.locator('.official-position-group > h3')).toHaveText([
    'Mayor',
    'Vice Mayor',
    'Sangguniang Bayan Members',
    'Ex-Officio Sangguniang Bayan Members',
  ]);
  await expect(page.locator('.official-list-entry h4')).toHaveText([
    'Hon. Constantino H. Reyes',
    'Hon. Kim Geronimo B. Fuentes',
    'Hon. Galicano E. Atup',
    'Hon. Isidore G. Besas',
    'Hon. Daniel R. Delima II',
    'Hon. Mansueto Diangco',
    'Hon. Vincent Maximillian T. Entero',
    'Hon. Facundo D. Gavas Jr',
    'Hon. Glaiza Mae A. Revilla',
    'Hon. Efren S. Tanjay',
    'Hon. John Phillip S. Nebria',
    'Hon. Renildo M. Valleser',
  ]);
  const valleser = page
    .locator('.official-list-item')
    .filter({ hasText: 'Hon. Renildo M. Valleser' });
  const nebria = page
    .locator('.official-list-item')
    .filter({ hasText: 'Hon. John Phillip S. Nebria' });
  const gavas = page
    .locator('.official-list-item')
    .filter({ hasText: 'Hon. Facundo D. Gavas Jr' });
  await expect(valleser.locator('.official-details')).toContainText('2025');
  await expect(valleser.locator('.official-details')).toContainText('2028');
  await expect(nebria.locator('.official-details')).toContainText('2023');
  await expect(nebria.locator('.official-details')).toContainText('2028');
  await expect(
    valleser.locator(
      '.official-sources a[href="https://www.facebook.com/municipalityofubay/posts/padayon-sa-ligdong-nga-serbisyo-para-sa-mga-ubayano-hon-renildo-m-valleser-of-ba/1249763437184103/"]'
    )
  ).toBeVisible();
  await expect(
    nebria.locator(
      '.official-sources a[href="https://www.facebook.com/sk.fed.ubay/"]'
    )
  ).toBeVisible();
  await expect(
    gavas.locator(
      '.official-sources a[href="https://dilgbohol.com/LGUs"]'
    )
  ).toBeVisible();
  await expect(
    page
      .locator('.official-position-group')
      .nth(0)
      .locator('.official-details dt:first-child')
  ).toHaveText('Office');
  await expect(
    page
      .locator('.official-position-group')
      .nth(1)
      .locator('.official-details dt:first-child')
  ).toHaveText('Office');
  await expect(
    page
      .locator('.official-position-group')
      .nth(2)
      .locator('.official-details dt:first-child')
  ).toHaveText(Array(8).fill('Chairmanship'));
  await expect(
    page
      .locator('.official-position-group')
      .nth(2)
      .locator('.official-details dd:first-of-type')
  ).toHaveText(Array(8).fill('Not yet verified'));
  await expect(
    page
      .locator('.official-position-group')
      .nth(3)
      .locator('.official-details dt:first-child')
  ).toHaveText(Array(2).fill('Chairmanship'));
  await expect(
    page
      .locator('.official-position-group')
      .nth(3)
      .locator('.official-details dd:first-of-type')
  ).toHaveText(Array(2).fill('Not yet verified'));
  await expect(page.locator('.official-role')).toHaveText([
    'Municipal Federation of Sangguniang Kabataan President',
    'Association of Barangay Councils (ABC) President',
  ]);
  await expect(page.locator('.official-list-item')).toHaveCount(12);
  await expect(page.locator('.official-list img')).toHaveCount(0);
  await expect(page.locator('.official-card')).toHaveCount(0);
  await expect(
    page.getByRole('heading', { name: 'Ruyeras, Gerald Bulabos' })
  ).toHaveCount(0);
  const firstOfficialSource = await page
    .locator('.official-sources a')
    .first()
    .boundingBox();
  expect(firstOfficialSource?.height).toBeGreaterThanOrEqual(44);
  await expect(page.locator('.official-roster')).not.toContainText('Holdover');
  await expect(page.locator('.official-roster')).not.toContainText(
    'Verification'
  );
  await expect(page.locator('.official-roster')).not.toContainText(
    'Last reviewed'
  );
  await expect(page.locator('.official-roster')).not.toContainText(
    'maintainer review'
  );
  await expect(page.locator('.official-roster')).not.toContainText(
    'Better Ubay maintainer confirmation'
  );
  await expect(page.locator('.official-roster')).not.toContainText(
    'Ubay 2025-2028 term dates'
  );
  await expect(page.locator('.official-roster')).toContainText(
    'DILG Bohol Province Local Government Units Directory'
  );
});

test('office service counts match between government and services directories', async ({
  page,
}) => {
  await page.goto('/government');
  const governmentCards = page.locator(
    'section[aria-labelledby="offices-heading"] .directory-card'
  );
  await expect(governmentCards).toHaveCount(21);
  const governmentCounts = await governmentCards.evaluateAll(cards =>
    cards.map(card => [
      card.querySelector('h2')?.textContent?.trim() ?? '',
      card
        .querySelector('.directory-card-service-count')
        ?.textContent?.trim() ?? '',
    ])
  );
  expect(governmentCounts).toContainEqual([
    'General Services Office',
    '1 service guide',
  ]);
  expect(governmentCounts).toContainEqual([
    'Municipal Health Officer',
    '29 service guides',
  ]);
  expect(governmentCounts).toContainEqual([
    'Municipal Planning and Development Office',
    '0 service guides',
  ]);

  await page.goto('/services');
  const serviceGroups = page.locator('.service-office-group');
  await expect(serviceGroups).toHaveCount(21);
  const serviceCounts = await serviceGroups.evaluateAll(groups =>
    groups.map(group => [
      group.querySelector('h2')?.textContent?.trim() ?? '',
      group.querySelector('.service-office-count')?.textContent?.trim() ?? '',
    ])
  );
  expect(new Map(serviceCounts)).toEqual(new Map(governmentCounts));
  const totalServices = serviceCounts.reduce(
    (total, [, count]) => total + Number.parseInt(count, 10),
    0
  );
  expect(totalServices).toBe(117);
});

test('draft office detail displays unverified label and hides review cycle fields', async ({
  page,
}) => {
  await page.goto('/government/offices/gso');
  await expect(
    page.getByRole('heading', { name: 'General Services Office' })
  ).toBeVisible();
  await expect(page.locator('.service-verification')).toContainText(
    'unverified'
  );
  await expect(page.locator('main')).toContainText('Last reviewed');
  await expect(page.locator('main')).toContainText('Not yet verified');
  await expect(page.locator('main')).not.toContainText('Reviewed by');
  await expect(page.locator('main')).not.toContainText('Review cycle');
  await expect(page.locator('main')).toContainText(
    '2nd Floor, Municipal Hall'
  );
  await expect(page.locator('main')).not.toContainText('Poblacion');
  await expect(page.locator('main')).not.toContainText('Trinidad');
  await expect(page.locator('main')).toContainText(
    'Address standardized for directory consistency.'
  );
  await expect(page.locator('main')).toContainText('Needs office confirmation');
  await expect(page.locator('main')).toContainText('Extracted on');
  await expect(page.locator('main')).toContainText(
    'Printed charter p. 173'
  );
  await expect(page.locator('main')).toContainText(
    'Service guides from this office'
  );
  await expect(
    page.getByRole('link', { name: 'Issuance of Office Supplies' })
  ).toHaveAttribute('href', '/services/issuance-of-office-supplies');
  await expect(
    page.getByRole('heading', { name: 'For LGU staff' })
  ).toBeVisible();
  await expect(page.locator('.office-service-group')).toHaveCount(1);
  await expect(
    page.locator('.office-service-group .service-related-list .status-badge')
  ).toHaveText('Not yet verified');

  await page.goto('/government/offices/secretary-sanggunian');
  await expect(
    page.getByRole('heading', {
      name: 'Office of the Secretary to the Sanggunian',
    })
  ).toBeVisible();
  await expect(page.locator('main')).toContainText(
    '2nd Floor, Municipal Hall'
  );
  await expect(page.locator('main')).not.toContainText('Poblacion');
  await expect(page.locator('main')).toContainText('09171063466');
  await expect(page.locator('main')).toContainText(
    "No services listed in the Citizen's Charter"
  );
  await expect(
    page.getByRole('link', { name: 'Office of the Sangguniang Bayan' })
  ).toHaveAttribute('href', '/government/offices/sanggunian');

  await page.goto('/government/offices/peso');
  await expect(
    page.getByRole('heading', {
      name: 'Public Employment Service Office (PESO)',
    })
  ).toBeVisible();
  await expect(page.locator('main')).toContainText('About PESO');
  await expect(page.locator('main')).toContainText('PESO UBAY - 2026');
  await expect(page.locator('main')).toContainText(
    "No services listed in the Citizen's Charter"
  );

  await page.goto('/government/offices/tourism');
  await expect(
    page.getByRole('heading', { name: 'Ubay Tourism Office' })
  ).toBeVisible();
  await expect(page.locator('main')).toContainText('Ubay Tourism');
  await expect(page.locator('main')).toContainText(
    '2nd Floor, Business One Stop Shop (BOSS) Building'
  );
  await expect(
    page.getByRole('link', { name: 'Ubay Tourism | Facebook' })
  ).toHaveAttribute('href', 'https://www.facebook.com/AtoNiUbay/');
  await expect(page.locator('main')).toContainText(
    "No services listed in the Citizen's Charter"
  );

  await page.goto('/government/offices/civil-registrar');
  await expect(
    page.getByRole('heading', { name: 'Public services' })
  ).toBeVisible();
  await expect(page.locator('.office-service-group')).toHaveCount(1);
  await expect(
    page.locator('.office-service-group .service-related-list li')
  ).toHaveCount(16);

  await page.goto('/government/offices/planning');
  await expect(
    page.getByRole('heading', {
      name: 'Municipal Planning and Development Office',
    })
  ).toBeVisible();
  await expect(page.locator('main')).toContainText(
    "No services listed in the Citizen's Charter"
  );
  await expect(page.locator('.office-service-group')).toHaveCount(0);

  await page.goto('/government/offices/vice-mayor');
  await expect(page.locator('main')).toContainText(
    '2nd Floor, Municipal Hall'
  );
  await expect(page.locator('main')).toContainText('09171063466');
  await page.goto('/government/offices/sanggunian');
  await expect(page.locator('main')).toContainText(
    '2nd Floor, Municipal Hall'
  );
  await expect(page.locator('main')).toContainText('09171063466');
});

test('barangays route lists 44 pressable disclosures with captain details', async ({
  page,
}) => {
  await page.goto('/barangays');
  await expect(
    page.getByRole('heading', { name: 'Barangays of Ubay' })
  ).toBeVisible();
  const cards = page.locator('details.barangay-card');
  await expect(cards).toHaveCount(44);

  const achila = cards.filter({
    has: page.getByRole('heading', { name: 'Achila', exact: true }),
  });
  const summary = achila.locator('summary');
  await expect(summary).toBeVisible();
  await expect(summary).toContainText('PSGC 0701246001');
  await expect(achila).not.toHaveAttribute('open');

  await summary.click();
  await expect(achila).toHaveAttribute('open');
  await expect(achila.locator('.barangay-panel')).toBeVisible();
  await expect(achila.locator('.barangay-panel')).toContainText(
    'Ruyeras, Gerald Bulabos'
  );
  await expect(achila.locator('.barangay-panel')).toContainText('2023 - 2028');
  await expect(achila.locator('.barangay-panel')).toContainText(
    'Phone: Not yet verified'
  );
  await expect(
    achila.getByRole('link', { name: 'View barangay details: Achila' })
  ).toHaveAttribute('href', '/barangays/achila');
  await expect(page.locator('.barangay-directory a[href^="tel:"]')).toHaveCount(
    11
  );

  const benliw = cards.filter({
    has: page.getByRole('heading', { name: 'Benliw', exact: true }),
  });
  await benliw.locator('summary').click();
  await expect(
    benliw.getByRole('link', { name: 'Phone: 0950 021 5433' })
  ).toHaveAttribute('href', 'tel:09500215433');

  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(achila).not.toHaveAttribute('open');

  const directoryText = await page.locator('.barangay-directory').textContent();
  expect(directoryText).not.toMatch(/\b(1ST|2ND|3RD)\b/);
});

test('desktop barangay columns pack cards without stretching neighbors when opened', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/barangays');

  const cards = page.locator('details.barangay-card');
  const columns = page.locator('.barangay-column');
  const otherColumnFirst = columns.nth(1).locator('details.barangay-card').first();
  await expect(columns).toHaveCount(2);
  await expect(cards.nth(0)).toBeVisible();
  await expect(cards.nth(1)).toBeVisible();
  await expect(otherColumnFirst).toBeVisible();

  const secondBefore = await cards.nth(1).boundingBox();
  const otherBefore = await otherColumnFirst.boundingBox();
  expect(secondBefore).not.toBeNull();
  expect(otherBefore).not.toBeNull();
  if (!secondBefore || !otherBefore) {
    throw new Error('Barangay cards are missing');
  }

  const first = cards.nth(0);
  await first.locator('summary').click();
  await expect(first).toHaveAttribute('open');
  await expect(first.locator('.barangay-panel')).toBeVisible();

  const firstAfter = await first.boundingBox();
  const secondAfter = await cards.nth(1).boundingBox();
  const otherAfter = await otherColumnFirst.boundingBox();
  expect(firstAfter).not.toBeNull();
  expect(secondAfter).not.toBeNull();
  expect(otherAfter).not.toBeNull();
  if (!firstAfter || !secondAfter || !otherAfter) {
    throw new Error('Opened barangay cards are missing');
  }

  expect(firstAfter.height).toBeGreaterThan(200);
  expect(Math.abs(secondAfter.height - secondBefore.height)).toBeLessThan(1);
  expect(Math.abs(secondAfter.x - secondBefore.x)).toBeLessThan(1);
  expect(Math.abs(secondAfter.y - secondBefore.y)).toBeGreaterThan(50);
  expect(
    Math.abs(secondAfter.y - (firstAfter.y + firstAfter.height))
  ).toBeLessThan(1);
  expect(Math.abs(otherAfter.y - otherBefore.y)).toBeLessThan(1);
  expect(Math.abs(otherAfter.height - otherBefore.height)).toBeLessThan(1);

  await page.setViewportSize({ width: 360, height: 800 });
  await page.reload();
  const stacked = await columns.evaluateAll(elements =>
    elements.map(element => {
      const box = element.getBoundingClientRect();
      return { x: box.x, y: box.y, height: box.height, width: box.width };
    })
  );
  expect(stacked).toHaveLength(2);
  expect(Math.abs(stacked[0].x - stacked[1].x)).toBeLessThan(1);
  expect(Math.abs(stacked[0].width - stacked[1].width)).toBeLessThan(1);
  expect(Math.abs(stacked[1].y - (stacked[0].y + stacked[0].height))).toBeLessThan(
    1
  );
});

test('barangay detail displays Punong Barangay, term, and sources', async ({
  page,
}) => {
  await page.goto('/barangays/achila');
  await expect(
    page.getByRole('heading', { name: 'Achila', exact: true })
  ).toBeVisible();
  await expect(page.locator('.service-verification')).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText('Reviewed by');
  await expect(page.locator('main')).not.toContainText('Review cycle');
  const details = page.locator('.barangay-details');
  await expect(details).toContainText('0701246001');
  await expect(details).toContainText('Ruyeras, Gerald Bulabos');
  await expect(details).toContainText('2023 - 2028');
  await expect(details).toContainText('Phone: Not yet verified');
  const sources = page.locator('.service-detail-aside');
  await expect(sources).toContainText('DILG Barangay Officials Directory');
  await expect(sources).toContainText('PSGC');

  const demography = page.locator('.barangay-demography');
  await expect(
    demography.getByRole('heading', { name: 'Population and land' })
  ).toBeVisible();
  const cards = demography.locator('.barangay-stat-card');
  await expect(cards).toHaveCount(2);
  await expect(cards.nth(0)).toContainText('2024 population');
  await expect(cards.nth(0)).toContainText('1,794');
  await expect(
    cards.nth(0).getByRole('link', { name: /PSA 2024 POPCEN/ })
  ).toHaveAttribute(
    'href',
    'https://statistics.bettergov.ph/datasets/2c23084fb2da9a5c6c62'
  );
  await expect(cards.nth(1)).toContainText('Land area');
  await expect(cards.nth(1)).toContainText('3.69 km²');
  await expect(demography).not.toContainText('2020');
  await expect(demography).not.toContainText('ha');
  await expect(
    cards.nth(1).getByRole('link', { name: /Bohol PPDO/ })
  ).toHaveAttribute(
    'href',
    'https://ppdo.bohol.gov.ph/maps/municipal-maps/2nd-district/ubay/thematic-maps/land-classification-map/'
  );
  await expect(demography).toContainText('Census reference date');
  await expect(demography).toContainText('July 1, 2024');
  await expect(demography).toContainText('Rural');
  await expect(demography).toContainText('071246001');
  await expect(page.locator('.service-detail-main .barangay-map-section')).toHaveCount(
    1
  );
  const layoutOrder = await page.evaluate(() => {
    const demographyNode = document.querySelector('.barangay-demography');
    const mapNode = document.querySelector('.barangay-map-section');
    const detailsNode = document.querySelector('.barangay-details');
    if (!demographyNode || !mapNode || !detailsNode) return null;
    return {
      statsBeforeMap: Boolean(
        demographyNode.compareDocumentPosition(mapNode) &
          Node.DOCUMENT_POSITION_FOLLOWING
      ),
      mapBeforeDetails: Boolean(
        mapNode.compareDocumentPosition(detailsNode) &
          Node.DOCUMENT_POSITION_FOLLOWING
      ),
    };
  });
  expect(layoutOrder).toEqual({ statsBeforeMap: true, mapBeforeDetails: true });

  await page.goto('/barangays/benliw');
  const benliwDetails = page.locator('.barangay-details');
  await expect(benliwDetails).toContainText('Vallecera, Jaylord Laguerta');
  await expect(benliwDetails).toContainText('Phone: 0950 021 5433');
  await expect(
    benliwDetails.getByRole('link', { name: 'Phone: 0950 021 5433' })
  ).toHaveAttribute('href', 'tel:09500215433');
});

test('barangay boundary map lazy-loads only the Ubay dataset and supports zoom and pan', async ({
  page,
}) => {
  await stubMapTiles(page);
  const geoRequests: string[] = [];
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.pathname.startsWith('/geo/')) geoRequests.push(url.pathname);
  });

  await page.goto('/barangays/achila');
  await waitForHydration(page);
  const section = page.locator('.barangay-map-section');
  await expect(section.locator('.barangay-map-canvas')).toHaveCount(0);
  await expect(section.locator('.barangay-map-loading')).toContainText(
    'Loading barangay boundary map'
  );
  expect(geoRequests).toEqual([]);

  await section.scrollIntoViewIfNeeded();
  const map = section.locator('.barangay-map-canvas.leaflet-container');
  await expect(map).toBeVisible({ timeout: 10_000 });
  const selected = section.locator(
    'path[data-barangay-psgc="0701246001"][data-selected="true"]'
  );
  await expect(selected).toHaveCount(1);
  await expect(selected).toHaveAttribute('fill', '#f2a93b');
  await expect(section.locator('path[data-barangay-psgc]')).toHaveCount(44);
  await expect(section.locator('path[data-selected="true"]')).toHaveCount(1);
  await expect(
    section
      .locator('path[data-barangay-psgc]:not([data-selected="true"])')
      .first()
  ).toHaveAttribute('fill', '#d9e4ec');
  expect(geoRequests).toEqual(['/geo/ubay-barangays.geojson']);

  await expect(map).toHaveAttribute('role', 'region');
  await expect(map).toHaveAttribute(
    'aria-label',
    'Interactive boundary map of Achila in Ubay, Bohol'
  );
  await expect(section.locator('.barangay-map-label')).toContainText(
    'Selected barangay'
  );
  await expect(section.locator('.barangay-map-label strong')).toHaveText(
    'Achila'
  );
  await expect(section.locator('.barangay-map-legend')).toContainText(
    'Selected barangay'
  );
  await expect(section.locator('.barangay-map-legend')).toContainText(
    'Neighboring barangay'
  );
  await expect(section.locator('.barangay-map-caption')).toContainText(
    'PSGC 3Q 2026, 1% simplification'
  );
  const attribution = section.locator('.barangay-map-attribution');
  await expect(attribution).toContainText(
    'NAMRIA and PSA via OCHA COD-AB (CC BY-IGO)'
  );
  await expect(
    attribution.getByRole('link', { name: 'philippines-json-maps' })
  ).toHaveAttribute(
    'href',
    /c723de5be61a2445cb1494d4f8c00ec211a30601/
  );
  await expect(
    attribution.getByRole('link', { name: 'OCHA COD-AB' })
  ).toHaveAttribute('href', 'https://data.humdata.org/dataset/cod-ab-phl');
  await expect(
    attribution.getByRole('link', { name: 'OpenStreetMap' })
  ).toHaveAttribute('href', 'https://www.openstreetmap.org/copyright');

  await expect(page.locator('.barangay-demography')).toBeVisible();
  await expect(page.locator('.service-detail-aside')).toContainText(
    'DILG Barangay Officials Directory'
  );

  const fit = await section.evaluate((node, psgcCode) => {
    const canvas = node.querySelector('.barangay-map-canvas');
    const path = node.querySelector(
      `path[data-barangay-psgc="${psgcCode}"][data-selected="true"]`
    );
    if (!canvas || !path) return null;
    const canvasBox = canvas.getBoundingClientRect();
    const pathBox = path.getBoundingClientRect();
    const tolerance = 4;
    return {
      width: pathBox.width,
      height: pathBox.height,
      inside:
        pathBox.left >= canvasBox.left - tolerance &&
        pathBox.right <= canvasBox.right + tolerance &&
        pathBox.top >= canvasBox.top - tolerance &&
        pathBox.bottom <= canvasBox.bottom + tolerance,
      centered:
        Math.abs(
          (pathBox.left + pathBox.right) / 2 -
            (canvasBox.left + canvasBox.right) / 2
        ) <=
          canvasBox.width * 0.25 &&
        Math.abs(
          (pathBox.top + pathBox.bottom) / 2 -
            (canvasBox.top + canvasBox.bottom) / 2
        ) <=
          canvasBox.height * 0.25,
    };
  }, '0701246001');
  expect(fit).not.toBeNull();
  if (!fit) throw new Error('Selected boundary was not rendered');
  expect(fit.width).toBeGreaterThan(0);
  expect(fit.height).toBeGreaterThan(0);
  expect(fit.inside).toBe(true);
  expect(fit.centered).toBe(true);

  await expect(section.locator('.leaflet-control-scale-line')).toBeVisible();
  const beforeZoom = await selected.boundingBox();
  expect(beforeZoom).not.toBeNull();
  await section.locator('.leaflet-control-zoom-in').click();
  await expect
    .poll(async () => (await selected.boundingBox())?.width ?? 0)
    .toBeGreaterThan((beforeZoom?.width ?? 0) + 10);

  const beforePan = await selected.boundingBox();
  expect(beforePan).not.toBeNull();
  await map.focus();
  await page.keyboard.press('ArrowRight');
  await expect
    .poll(
      async () =>
        Math.abs(((await selected.boundingBox())?.x ?? 0) - (beforePan?.x ?? 0))
    )
    .toBeGreaterThan(10);
});

test('all 44 barangay detail pages render their PSGC-matched boundary map', async ({
  page,
}) => {
  test.setTimeout(180_000);
  await stubMapTiles(page);
  const geoRequests = new Set<string>();
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.pathname.startsWith('/geo/')) geoRequests.add(url.pathname);
  });

  const records = await loadBarangayRecords();
  expect(records).toHaveLength(44);

  for (const record of records) {
    await page.goto(`/barangays/${record.id}`);
    await waitForHydration(page);
    const section = page.locator('.barangay-map-section');
    await section.scrollIntoViewIfNeeded();
    const selected = section.locator(
      `path[data-barangay-psgc="${record.psgcCode}"][data-selected="true"]`
    );
    await expect(selected, record.name).toHaveCount(1, { timeout: 10_000 });
    await expect(section.locator('path[data-barangay-psgc]')).toHaveCount(44);
    await expect(section.locator('path[data-selected="true"]')).toHaveCount(1);
    await expect(section.locator('.barangay-map-label strong')).toHaveText(
      record.name
    );
    await expect(section.locator('.barangay-map-canvas')).toHaveAttribute(
      'role',
      'region'
    );
    await expect(section.locator('.barangay-map-canvas')).toHaveAttribute(
      'aria-label',
      `Interactive boundary map of ${record.name} in Ubay, Bohol`
    );
    await expect(section.locator('.barangay-map-fallback')).toHaveCount(0);
    await expect(page.locator('.barangay-details')).toContainText(
      record.psgcCode
    );

    const fit = await section.evaluate((node, psgcCode) => {
      const canvas = node.querySelector('.barangay-map-canvas');
      const path = node.querySelector(
        `path[data-barangay-psgc="${psgcCode}"][data-selected="true"]`
      );
      if (!canvas || !path) return null;
      const canvasBox = canvas.getBoundingClientRect();
      const pathBox = path.getBoundingClientRect();
      const tolerance = 4;
      return {
        width: pathBox.width,
        height: pathBox.height,
        inside:
          pathBox.left >= canvasBox.left - tolerance &&
          pathBox.right <= canvasBox.right + tolerance &&
          pathBox.top >= canvasBox.top - tolerance &&
          pathBox.bottom <= canvasBox.bottom + tolerance,
        centered:
          Math.abs(
            (pathBox.left + pathBox.right) / 2 -
              (canvasBox.left + canvasBox.right) / 2
          ) <=
            canvasBox.width * 0.25 &&
          Math.abs(
            (pathBox.top + pathBox.bottom) / 2 -
              (canvasBox.top + canvasBox.bottom) / 2
          ) <=
            canvasBox.height * 0.25,
      };
    }, record.psgcCode);
    expect(fit, record.name).not.toBeNull();
    if (!fit) continue;
    expect(fit.width, record.name).toBeGreaterThan(0);
    expect(fit.height, record.name).toBeGreaterThan(0);
    expect(fit.inside, record.name).toBe(true);
    expect(fit.centered, record.name).toBe(true);
  }

  expect([...geoRequests]).toEqual(['/geo/ubay-barangays.geojson']);
});

test('Cebuano barangay boundary map localizes copy and renders MultiPolygon boundaries', async ({
  page,
}) => {
  await stubMapTiles(page);
  const records = await loadBarangayRecords();
  const fatima = records.find(record => record.name === 'Fatima');
  expect(fatima).toBeDefined();
  if (!fatima) throw new Error('Fatima record is missing');

  await page.goto('/ceb/barangays/fatima');
  await waitForHydration(page);
  const section = page.locator('.barangay-map-section');
  await section.scrollIntoViewIfNeeded();
  const selected = section.locator(
    `path[data-barangay-psgc="${fatima.psgcCode}"][data-selected="true"]`
  );
  await expect(selected).toHaveCount(1);
  await expect(section.locator('path[data-barangay-psgc]')).toHaveCount(44);
  const selectedPath = await selected.getAttribute('d');
  expect(selectedPath?.match(/M/g)?.length).toBeGreaterThanOrEqual(2);

  await expect(
    section.getByRole('heading', { name: 'Fatima mapa sa utlanan' })
  ).toBeVisible();
  await expect(section.locator('.map-badge')).toHaveText(
    'Interaktibo nga mapa sa utlanan'
  );
  await expect(section.locator('.barangay-map-label span')).toHaveText(
    'Napili nga barangay'
  );
  await expect(section.locator('.barangay-map-legend')).toContainText(
    'Kasikbit nga barangay'
  );
  await expect(section.locator('.barangay-map-canvas')).toHaveAttribute(
    'aria-label',
    'Interaktibo nga mapa sa utlanan sa Fatima sa Ubay, Bohol'
  );
  await expect(section.locator('.barangay-map-caption')).toContainText(
    'PSGC 3Q 2026, 1% nga pagpasimple'
  );
  await expect(section.locator('.barangay-map-attribution')).toContainText(
    'NAMRIA ug PSA pinaagi sa OCHA COD-AB (CC BY-IGO)'
  );
  await expect(section.locator('.leaflet-control-attribution')).toContainText(
    'OpenStreetMap'
  );
  await expect(section.locator('.leaflet-control-attribution')).toContainText(
    'NAMRIA/PSA'
  );
});

test('barangay boundary map falls back cleanly when data fails', async ({
  page,
}) => {
  await stubMapTiles(page);
  await page.route('**/geo/ubay-barangays.geojson', route => route.abort());
  await page.goto('/barangays/achila');
  await waitForHydration(page);
  const section = page.locator('.barangay-map-section');
  await section.scrollIntoViewIfNeeded();
  const fallback = section.locator('.barangay-map-fallback');
  await expect(fallback).toBeVisible({ timeout: 10_000 });
  await expect(section.locator('.barangay-map-canvas')).toHaveCount(0);
  await expect(section.locator('.barangay-map-label')).toHaveCount(0);
  await expect(fallback.locator('.barangay-map-fallback-note')).toContainText(
    'could not be loaded'
  );
  await expect(section.locator('.barangay-map-frame img')).toHaveCount(0);
  await expect(section.locator('.barangay-map-caption')).toContainText(
    'interactive boundary map is unavailable'
  );
  await expect(page.locator('.barangay-demography')).toContainText('3.69 km²');
  await expect(page.locator('.barangay-details')).toContainText('0701246001');
});

test('barangay boundary map is responsive across viewports and reflows at 180 CSS px', async ({
  page,
}) => {
  await stubMapTiles(page);
  await page.goto('/barangays/achila');
  await waitForHydration(page);
  const section = page.locator('.barangay-map-section');
  await section.scrollIntoViewIfNeeded();
  await expect(
    section.locator('path[data-barangay-psgc="0701246001"][data-selected="true"]')
  ).toHaveCount(1, { timeout: 10_000 });

  const readLayout = () =>
    page.evaluate(() => {
      const canvas = document.querySelector('.barangay-map-canvas');
      const frame = document.querySelector('.barangay-map-frame');
      return {
        viewportWidth: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        bodyWidth: document.body.scrollWidth,
        canvasWidth: canvas?.getBoundingClientRect().width ?? 0,
        frameHeight: frame?.getBoundingClientRect().height ?? 0,
      };
    });

  const mobile = await readLayout();
  expect(mobile.documentWidth).toBeLessThanOrEqual(360);
  expect(mobile.bodyWidth).toBeLessThanOrEqual(360);
  expect(mobile.canvasWidth).toBeGreaterThan(0);
  expect(mobile.frameHeight).toBeCloseTo(320, 0);

  await page.setViewportSize({ width: 768, height: 1024 });
  await expect
    .poll(async () => (await readLayout()).frameHeight)
    .toBeCloseTo(440, 0);
  const tablet = await readLayout();
  expect(tablet.documentWidth).toBeLessThanOrEqual(768);
  expect(tablet.bodyWidth).toBeLessThanOrEqual(768);
  expect(tablet.canvasWidth).toBeGreaterThan(mobile.canvasWidth);

  await page.setViewportSize({ width: 1280, height: 900 });
  const desktop = await readLayout();
  expect(desktop.documentWidth).toBeLessThanOrEqual(1280);
  expect(desktop.bodyWidth).toBeLessThanOrEqual(1280);
  expect(desktop.canvasWidth).toBeGreaterThan(tablet.canvasWidth);
  expect(desktop.frameHeight).toBeCloseTo(440, 0);

  await page.setViewportSize({ width: 180, height: 800 });
  await expect
    .poll(async () => (await readLayout()).frameHeight)
    .toBeCloseTo(280, 0);
  const narrow = await readLayout();
  expect(narrow.documentWidth).toBeLessThanOrEqual(180);
  expect(narrow.bodyWidth).toBeLessThanOrEqual(180);
  expect(narrow.canvasWidth).toBeGreaterThan(0);
  expect(narrow.canvasWidth).toBeLessThanOrEqual(180);
});

test('barangay detail with boundary map has no serious axe violations', async ({
  page,
}) => {
  await stubMapTiles(page);
  await page.goto('/barangays/achila');
  await waitForHydration(page);
  await page.locator('.barangay-map-section').scrollIntoViewIfNeeded();
  await expect(page.locator('path[data-selected="true"]')).toHaveCount(1, {
    timeout: 10_000,
  });
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter(
    violation =>
      violation.impact === 'serious' || violation.impact === 'critical'
  );
  expect(serious).toEqual([]);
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

test('Cebuano routes render reviewed Cebuano interface copy', async ({
  page,
}) => {
  await page.goto('/ceb');
  await expect(
    page.getByRole('link', { name: 'Mga serbisyo', exact: true }).first()
  ).toBeVisible();
  await expect(
    page.getByRole('complementary', { name: 'Impormasyon sa emerhensya' })
  ).toBeVisible();
  await expect(page.getByRole('contentinfo')).not.toContainText(
    'Portal nga gipadagan sa komunidad ug dili opisyal; dili kini website sa gobyerno.'
  );
  await expect(page.getByRole('contentinfo')).toContainText(
    'Portal sa impormasyon sa komunidad · Ubay, Bohol'
  );

  await page.goto('/ceb/services');
  await expect(
    page.getByRole('heading', {
      name: 'Mga lokal nga serbisyo ug adlaw-adlaw nga transaksyon',
    })
  ).toBeVisible();
});

test('transparency route lists the LGU documents with an unverified label', async ({
  page,
}) => {
  await page.goto('/transparency');
  await expect(
    page.getByRole('heading', { name: 'Public documents and records' })
  ).toBeVisible();
  await expect(page.locator('.transparency-count')).toHaveText(
    '2 documents shown'
  );
  await expect(page.locator('.transparency-results a.directory-card')).toHaveCount(
    2
  );
  await expect(
    page.getByRole('link', { name: /Citizen's Charter/ })
  ).toHaveAttribute('href', '/transparency/ubay-citizens-charter');
  await expect(
    page.getByRole('link', { name: /2022 Revised Local Revenue Code/ })
  ).toHaveAttribute('href', '/transparency/ubay-revenue-code-2022');
  await expect(page.locator('.transparency-results')).toContainText(
    'Not yet verified'
  );

  await page.goto('/ceb/transparency');
  await expect(
    page.getByRole('heading', { name: 'Mga publikong dokumento ug rekord' })
  ).toBeVisible();
  await expect(page.locator('.transparency-results a.directory-card')).toHaveCount(
    2
  );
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

test('unverified draft documents show details, downloads, sources, and hosted PDFs download', async ({
  page,
}) => {
  const documents = [
    {
      id: 'ubay-citizens-charter',
      title:
        "Citizen's Charter (Revised 2023 Edition) — Municipal Ordinance No. 07, Series of 2024",
      file: 'ubay-citizens-charter.pdf',
      bytes: 8401348,
      sizeLabel: '8.0 MB',
      sourceUrl: 'http://www.lguubay.com/ARTA_CC_20240906.pdf',
    },
    {
      id: 'ubay-revenue-code-2022',
      title:
        '2022 Revised Local Revenue Code — Municipal Ordinance No. 13, Series of 2022',
      file: 'ubay-revenue-code-2022.pdf',
      bytes: 2400555,
      sizeLabel: '2.3 MB',
      sourceUrl:
        'https://www.lguubay.com/2022-Revised-Revenue-Code-of-the-Municipality-of-Ubay-Bohol.-SP-approved.pdf',
    },
  ];

  for (const document of documents) {
    await page.goto(`/transparency/${document.id}`);
    await expect(
      page.getByRole('heading', { level: 1, name: document.title })
    ).toBeVisible();
    await expect(page.locator('.service-verification')).toContainText(
      'Verification status: unverified'
    );
    const details = page.locator('.document-details');
    await expect(details).toContainText('PDF');
    await expect(details).toContainText(document.sizeLabel);
    await expect(
      page.getByRole('link', { name: /Open document \(PDF\)/ })
    ).toHaveAttribute('href', `/documents/${document.file}`);
    await expect(page.locator('.document-disclaimer')).toHaveText(
      'Copy of an LGU document; check with the office for amendments'
    );
    await expect(
      page.locator(`.service-detail-aside a[href="${document.sourceUrl}"]`)
    ).toHaveCount(1);
    const aside = page.locator('.service-detail-aside');
    await expect(aside).toContainText('Last reviewed');
    await expect(aside).toContainText('Not yet verified');
    await expect(aside).not.toContainText('Reviewed by');
    await expect(aside).not.toContainText('Review cycle');
  }

  const origin = new URL(page.url()).origin;
  for (const document of documents) {
    const response = await page.request.get(
      `${origin}/documents/${document.file}`
    );
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/pdf');
    const body = await response.body();
    expect(body.length).toBe(document.bytes);
    expect(body.subarray(0, 5).toString('latin1')).toBe('%PDF-');
  }
});

test('footer places municipal contacts beside the brand and retains the GitHub link', async ({
  page,
}) => {
  await page.goto('/');
  const footer = page.getByRole('contentinfo');

  await expect(footer).not.toContainText(
    'Community-run, unofficial site; not a government website.'
  );
  await expect(footer).not.toContainText(
    'Public records link to sources where available.'
  );
  const contribution = footer.locator('.footer-contribution');
  await expect(contribution).toContainText('Cost to the people of Ubay:');
  await expect(contribution.locator('.footer-cost-value')).toHaveText('₱0');
  await expect(footer).toContainText('© 2027 Better Ubay contributors');
  await expect(footer).toContainText('Website code is MIT-licensed');

  const municipalContact = footer.locator('.footer-municipal-contact');
  await expect(municipalContact).toContainText(
    'Barangay Poblacion, Ubay, Philippines, 06315'
  );
  await expect(municipalContact).toContainText(
    'Municipality contact information'
  );
  await expect(
    municipalContact.getByRole('link', { name: 'lguofubay@gmail.com' })
  ).toHaveAttribute('href', 'mailto:lguofubay@gmail.com');
  const municipalFacebookLink = municipalContact.getByRole('link', {
    name: 'Official LGU Facebook Page',
  });
  await expect(municipalFacebookLink).toHaveAttribute(
    'href',
    'https://www.facebook.com/municipalityofubay/'
  );
  await expect(municipalFacebookLink).toHaveAttribute('target', '_blank');
  await expect(municipalFacebookLink).toHaveAttribute('rel', 'noreferrer');

  const githubLink = footer.getByRole('link', {
    name: 'Contribute code to Better Ubay on GitHub',
  });
  await expect(githubLink).toHaveAttribute(
    'href',
    'https://github.com/yenprof/better-ubay'
  );
  await expect(githubLink).toHaveAttribute('target', '_blank');

  await expect(
    footer.getByRole('link', { name: 'Email for corrections or concerns' })
  ).toHaveAttribute(
    'href',
    'mailto:better-ubay@proton.me'
  );
  await expect(
    municipalContact.getByRole('link', { name: 'lguofubay@gmail.com' })
  ).toHaveCSS('min-height', '44px');
  await expect(municipalFacebookLink).toHaveCSS('min-height', '44px');

  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const sideGap = await footer.locator('.footer-brand').evaluate(element => {
      const mark = element.querySelector(':scope > img');
      const brandContent = element.querySelector(
        ':scope > .footer-brand-heading'
      );
      if (!mark || !brandContent) {
        return null;
      }

      return (
        brandContent.getBoundingClientRect().left -
        mark.getBoundingClientRect().right
      );
    });
    expect(sideGap).not.toBeNull();
    expect(sideGap).toBeGreaterThanOrEqual(10);

    const contactSpacing = await municipalContact.evaluate(element => {
      const address = element.querySelector('.footer-municipal-address');
      const label = address?.nextElementSibling;
      const links = label?.nextElementSibling;
      const emailLink = links?.querySelector('a[href^="mailto:"]');
      const facebook = links?.querySelector('a[target="_blank"]');
      if (
        !(address instanceof HTMLElement) ||
        !(label instanceof HTMLElement) ||
        !(links instanceof HTMLElement) ||
        !(emailLink instanceof HTMLElement) ||
        !(facebook instanceof HTMLElement)
      ) {
        return null;
      }

      return {
        addressToLabel:
          label.getBoundingClientRect().top -
          address.getBoundingClientRect().bottom,
        labelToLinks:
          links.getBoundingClientRect().top -
          label.getBoundingClientRect().bottom,
        linkGap:
          facebook.getBoundingClientRect().left -
          emailLink.getBoundingClientRect().right,
        linkTopDelta: Math.abs(
          facebook.getBoundingClientRect().top -
            emailLink.getBoundingClientRect().top
        ),
      };
    });
    expect(contactSpacing).not.toBeNull();
    expect(contactSpacing?.addressToLabel).toBeGreaterThanOrEqual(11);
    expect(contactSpacing?.labelToLinks).toBeLessThanOrEqual(6);
    expect(contactSpacing?.linkGap).toBeGreaterThanOrEqual(0);
    expect(contactSpacing?.linkGap).toBeLessThanOrEqual(12);
    expect(contactSpacing?.linkTopDelta).toBeLessThan(1);

    const contributionCenterOffset = await footer
      .locator('.footer-inner')
      .evaluate(element => {
        const contribution = element.querySelector('.footer-contribution');
        if (!(contribution instanceof HTMLElement)) {
          return null;
        }

        const inner = element.getBoundingClientRect();
        const box = contribution.getBoundingClientRect();
        return Math.abs(
          box.left + box.width / 2 - (inner.left + inner.width / 2)
        );
      });
    expect(contributionCenterOffset).not.toBeNull();
    expect(contributionCenterOffset).toBeLessThan(1);

    const legalCenterOffset = await footer
      .locator('.footer-base')
      .evaluate(element => {
        const meta = element.querySelector('.footer-meta');
        if (!(meta instanceof HTMLElement)) {
          return null;
        }

        const base = element.getBoundingClientRect();
        const box = meta.getBoundingClientRect();
        return Math.abs(
          box.left + box.width / 2 - (base.left + base.width / 2)
        );
      });
    expect(legalCenterOffset).not.toBeNull();
    expect(legalCenterOffset).toBeLessThan(1);
  }
});

test('corrections page provides the maintainer-supplied email', async ({
  page,
}) => {
  await page.goto('/corrections');
  await expect(
    page.getByRole('link', {
      name: 'Corrections email: better-ubay@proton.me',
    })
  ).toHaveAttribute('href', 'mailto:better-ubay@proton.me');
  await expect(page.locator('main')).toContainText(
    'not government feedback or complaints'
  );
  await page.setViewportSize({ width: 360, height: 800 });
  const emergencyLink = page.getByRole('link', {
    name: 'View emergency contacts',
  });
  await expect(emergencyLink).toHaveAttribute('href', '/emergency');
  const emergencyLinkBox = await emergencyLink.boundingBox();
  expect(emergencyLinkBox?.height).toBeGreaterThanOrEqual(44);

  await page.goto('/ceb/corrections');
  await expect(
    page.getByRole('link', { name: 'Tan-awa ang mga kontak sa emerhensya' })
  ).toHaveAttribute('href', '/ceb/emergency');
});

test('trust notice links to the official Ubay LGU Facebook Page', async ({
  page,
}) => {
  await page.goto('/');
  const facebookLink = page
    .getByRole('complementary', { name: 'Portal status' })
    .getByRole('link', {
      name: 'Official LGU Facebook Page',
    });

  await expect(facebookLink).toHaveAttribute(
    'href',
    'https://www.facebook.com/municipalityofubay/'
  );
  await expect(facebookLink).toHaveAttribute('target', '_blank');
  await expect(facebookLink).toHaveAttribute('rel', 'noreferrer');
});

test('emergency route exposes national and human-reviewed local numbers', async ({ page }) => {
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
  await expect(page.getByRole('link', { name: 'Call 0998 598 6436' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Call 0917 118 6347' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Call 0935 454 9264' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'PNP Ubay Police Station' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Fire Station Ubay' })).toBeVisible();
  const emergencyCards = page.locator('.emergency-contact-card');
  await expect(
    emergencyCards.getByRole('link', { name: 'Official Facebook page' })
  ).toHaveCount(10);
  await expect(
    emergencyCards.getByRole('link', { name: 'Official Agency Facebook Page' })
  ).toHaveCount(0);
  await expect(
    emergencyCards.getByRole('link', { name: 'Emergency Hotline Reference Post' })
  ).toHaveCount(0);
  await expect(
    emergencyCards.getByRole('link', {
      name: 'Official Facebook Page',
      exact: true,
    })
  ).toHaveCount(0);
  const mdrrmoCard = page
    .locator('.emergency-contact-card')
    .filter({ has: page.getByRole('heading', { name: 'MDRRMO Ubay' }) });
  const mdrrmoFacebookPage = mdrrmoCard.getByRole('link', {
    name: 'Official Facebook page',
  });
  await expect(mdrrmoFacebookPage).toHaveAttribute(
    'href',
    'https://www.facebook.com/mdrrmoubay/'
  );
  await expect(mdrrmoFacebookPage).toHaveAttribute('target', '_blank');
  await expect(mdrrmoFacebookPage).toHaveAttribute('rel', 'noreferrer');
  await expect(
    page.getByText('Local contacts under verification')
  ).toHaveCount(0);
});

test('emergency strip shares priority verified numbers and animates on mobile', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('.emergency-strip')).toHaveCount(1);
  const strip = page.getByRole('complementary', {
    name: 'Emergency information',
  });
  const links = strip.getByRole('link');

  await expect(links).toHaveCount(8);
  await expect(links.nth(0)).toHaveAttribute('href', 'tel:911');
  await expect(links.nth(1)).toHaveAttribute('href', 'tel:0985 205 0852');
  await expect(links.nth(0)).toBeInViewport();
  await expect(links.nth(1)).toBeInViewport();

  const animationName = await page
    .locator('.emergency-track')
    .evaluate(element => getComputedStyle(element).animationName);
  expect(animationName).toBe('emergency-ticker');
  await expect(page.locator('.emergency-track')).toBeVisible();
  const viewTransitionName = await strip.evaluate(
    element => getComputedStyle(element).viewTransitionName
  );
  expect(viewTransitionName).toBe('emergency-strip');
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
    await waitForHydration(page);
    const searchInput = page.getByRole('searchbox', { name: inputName });

    await expect(searchInput).toBeInViewport();
    await searchInput.fill(query);
    await page.getByRole('button', { name: buttonName }).click();
    await expect(page).toHaveURL(new RegExp(`${searchPath}\\?q=${query}$`));
    await expect(page.getByRole('searchbox', { name: inputName })).toHaveValue(
      query
    );
    const results = page.locator('.search-results a');
    await expect(results.first()).toBeVisible({ timeout: 15_000 });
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

test('emergency search snippets omit the repeated home ticker', async ({
  page,
}) => {
  await page.goto('/search?q=emergency');
  await expect(page.locator('.search-results li').first()).toBeVisible({
    timeout: 15_000,
  });
  await expect(
    page.getByRole('link', { name: 'Local information for everyday Ubay.' })
  ).toHaveCount(0);
  await expect(page.locator('.search-results')).not.toContainText(
    'MDRRMO Ubay0985'
  );
});

test('homepage shows only published services and keeps the search in the mobile viewport', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  await expect(page.getByRole('searchbox')).toBeInViewport();

  await expect(page.locator('.hero-popular-link')).toHaveCount(0);
  await expect(page.locator('.hero-services-empty')).toContainText(
    'View all services'
  );
  await expect(page.locator('.hero-services-empty')).not.toContainText(
    'No verified service guides yet'
  );
  await expect(page.locator('.hero-services-empty a')).toBeInViewport();
  await expect(page.locator('.municipality-overview')).toContainText('82,179');
  await expect(page.locator('.hero-photo')).toBeVisible();
  await expect(page.locator('.hero-mark')).toBeHidden();
  await expect(page.locator('.emergency-strip')).toBeInViewport();
  await expect(page.locator('.home-more-actions .button')).toHaveCount(2);

  await page.goto('/ceb');
  await expect(page.getByRole('searchbox')).toBeInViewport();
  await expect(page.locator('.hero-popular-link')).toHaveCount(0);
  await expect(page.locator('.hero-services-empty')).toContainText(
    'Tan-awa ang tanang serbisyo'
  );
  await expect(page.locator('.hero-services-empty')).not.toContainText(
    'Wala pa napamatud-ang giya sa serbisyo'
  );
  await expect(page.locator('.hero-services-empty a')).toBeInViewport();
  await expect(page.locator('.municipality-overview')).toContainText('82,179');
  await expect(page.locator('.emergency-strip')).toBeInViewport();
  await expect(page.locator('.hero-photo')).toBeVisible();
  await expect(page.locator('.hero-mark')).toBeHidden();
  await expect(page.locator('.home-more-actions .button')).toHaveCount(2);

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await expect(page.locator('.hero-mark')).toBeVisible();
  const hero = await page.locator('.hero').boundingBox();
  const photo = await page.locator('.hero-photo').boundingBox();
  expect(hero).not.toBeNull();
  expect(photo).not.toBeNull();
  if (!hero || !photo) throw new Error('Desktop hero elements are missing');
  expect(photo.x).toBe(hero.x);
  expect(photo.width).toBe(hero.width);
});

test('homepage controls fit and remain tappable at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');

  const metrics = await page.evaluate(() => {
    const targets = [
      '.menu-button',
      '.language-trigger',
      '.home-search-control button',
      '.hero-popular-link, .hero-services-empty a',
      '.home-more-actions .button-primary',
      '.home-more-actions .button-secondary',
    ];
    const heroHeading = document.querySelector('.hero h1');
    return {
      viewportWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      bodyFontSize: Number.parseFloat(getComputedStyle(document.body).fontSize),
      heroHeadingSize: heroHeading
        ? Number.parseFloat(getComputedStyle(heroHeading).fontSize)
        : 0,
      targets: targets.map(selector => {
        const element = document.querySelector(selector);
        return element
          ? {
              selector,
              height: element.getBoundingClientRect().height,
            }
          : { selector, height: 0 };
      }),
      serviceLinkBottom: document
        .querySelector('.hero-popular-link, .hero-services-empty a')
        ?.getBoundingClientRect().bottom,
    };
  });

  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.viewportWidth);
  expect(metrics.bodyFontSize).toBeGreaterThanOrEqual(16);
  expect(metrics.heroHeadingSize).toBeGreaterThanOrEqual(24);
  expect(metrics.serviceLinkBottom).toBeLessThanOrEqual(800);
  for (const target of metrics.targets) {
    expect(target.height, `${target.selector} touch target`).toBeGreaterThanOrEqual(
      44
    );
  }
});

test('homepage defers the map until it approaches the viewport', async ({
  page,
}) => {
  await stubMapTiles(page);
  await page.setViewportSize({ width: 360, height: 800 });

  await page.goto('/');
  await expect(page.locator('.map-loading')).toBeVisible();
  const mapLoadedBeforeScroll = await page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .some(entry => entry.name.includes('CivicMap-'))
  );
  expect(mapLoadedBeforeScroll).toBe(false);

  await page.locator('.map-loading').scrollIntoViewIfNeeded();
  await expect(page.locator('.civic-live')).toBeVisible();
  await expect(
    page.locator('.civic-live .barangay-map-canvas path[data-barangay-psgc]')
  ).toHaveCount(44);
  await expect(
    page.locator(
      '.civic-live .barangay-map-canvas path[data-selected="true"]'
    )
  ).toHaveCount(0);
  await expect(page.locator('.municipality-map-caption')).toContainText(
    'Not an official survey boundary or land-area measurement'
  );
});

test('notice precedes the emergency strip while navigation stays pinned', async ({
  page,
}) => {
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');

    const stripPositions = await page.evaluate(() => ({
      noticeTop: document
        .querySelector('.unofficial-notice')
        ?.getBoundingClientRect().top,
      emergencyTop: document
        .querySelector('.emergency-strip')
        ?.getBoundingClientRect().top,
    }));
    expect(stripPositions.noticeTop).toBeDefined();
    expect(stripPositions.emergencyTop).toBeDefined();
    expect(stripPositions.noticeTop!).toBeLessThan(stripPositions.emergencyTop!);

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

    const header = page.locator('.site-header');
    await expect(header).toBeVisible();
    await expect(header).toHaveCSS('position', 'sticky');

    const headerBox = await header.boundingBox();
    const emergencyBox = await page.locator('.emergency-strip').boundingBox();
    const noticeBox = await page.locator('.unofficial-notice').boundingBox();
    expect(headerBox?.y).toBe(0);
    expect(emergencyBox?.y).toBeLessThan(0);
    expect(noticeBox?.y).toBeLessThan(0);
  }
});

test('skip-to-main target clears the sticky header', async ({ page }) => {
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.locator('.skip-link')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main-content')).toBeFocused();

    await expect
      .poll(() =>
        page.evaluate(() => {
          const headerBottom = document
            .querySelector('.site-header')
            ?.getBoundingClientRect().bottom;
          const mainTop = document
            .querySelector('#main-content')
            ?.getBoundingClientRect().top;
          return headerBottom === undefined || mainTop === undefined
            ? Number.NEGATIVE_INFINITY
            : mainTop - headerBottom;
        })
      )
      .toBeGreaterThanOrEqual(0);
  }
});

test('homepage shows four sourced municipal statistics', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');

  const overview = page.locator('.municipality-overview');
  await expect(
    overview.getByRole('heading', { name: 'Ubay at a Glance' })
  ).toBeVisible();
  await expect(overview.locator('.map-loading')).toBeVisible();
  await expect(overview.locator('.stat-card')).toHaveCount(4);
  await expect(overview).toContainText('82,179');
  await expect(overview).toContainText('44');
  await expect(overview).toContainText('1st Class');
  await expect(overview).toContainText('335.06 km²');
  await expect(overview).toContainText('July 1, 2024');
  await expect(overview.locator('.stat-card-reference')).toHaveCount(4);
  await expect(overview.locator('.stat-card-reference').nth(0)).toHaveAttribute(
    'href',
    'https://psa.gov.ph/classification/psgc/barangays/0701246000'
  );
  await expect(overview.locator('.stat-card-reference').nth(3)).toHaveAttribute(
    'href',
    'https://rsso07.psa.gov.ph/content/highlights-population-municipality-ubay-based-results-2020-census-population-and-housing'
  );
  await expect(overview.locator('.population-comparison')).toHaveCount(0);
  const barangaysLinkAlignment = await overview
    .locator('.municipality-barangays-link')
    .evaluate(element => {
      const linkBounds = element.getBoundingClientRect();
      const icon = element.querySelector('svg');
      if (!icon) return false;
      const iconBounds = icon.getBoundingClientRect();
      return Math.abs(linkBounds.right - iconBounds.right) < 8;
    });
  expect(barangaysLinkAlignment).toBe(true);
  const mapPrecedesStatistics = await page.evaluate(() => {
    const map = document.querySelector('.municipality-overview .map-loading');
    const cards = document.querySelector(
      '.municipality-overview .stat-card-grid'
    );
    return Boolean(
      map &&
        cards &&
        (map.compareDocumentPosition(cards) &
          Node.DOCUMENT_POSITION_FOLLOWING)
    );
  });
  expect(mapPrecedesStatistics).toBe(true);
  await expect(overview.locator('.stat-card-grid')).toHaveCSS(
    'grid-template-columns',
    /.+ .+/
  );
});

test('homepage entrance animations respect reduced-motion preferences', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');

  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'smooth');
  await expect(page.locator('.hero-heading-row')).toHaveCSS(
    'animation-name',
    'hero-enter'
  );
  await expect(page.locator('.hero-description')).toHaveCSS(
    'animation-name',
    'hero-enter'
  );
  await expect(page.locator('.home-search')).toHaveCSS(
    'animation-name',
    'hero-enter'
  );
  await expect(page.locator('.hero-services')).toHaveCSS(
    'animation-name',
    'hero-enter'
  );
  await expect(page.locator('.hero-photo img')).toHaveCSS(
    'animation-name',
    'photo-settle'
  );
  const markWaves = page.locator('.ubay-mark-wave');
  expect(await markWaves.count()).toBeGreaterThan(0);
  for (const wave of await markWaves.all()) {
    await expect(wave).toHaveCSS('animation-name', 'draw-wave');
  }

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
  await expect(page.getByRole('searchbox')).toBeVisible();
  await expect(page.locator('.hero-services-empty')).toBeVisible();

  for (const selector of [
    '.hero-heading-row',
    '.hero-description',
    '.home-search',
    '.hero-services',
    '.hero-photo img',
  ]) {
    await expect(page.locator(selector)).toHaveCSS('animation-name', 'none');
  }
  for (const wave of await markWaves.all()) {
    await expect(wave).toHaveCSS('animation-name', 'none');
  }
  await expect(page.locator('.hero-photo img')).toHaveCSS('opacity', '1');
});

test('internal route links start React Router view transitions', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const doc = document as Document & {
      startViewTransition?: (update: () => void) => unknown;
    };
    const original = doc.startViewTransition;
    if (typeof original !== 'function') return;

    Object.defineProperty(doc, 'startViewTransition', {
      configurable: true,
      value: (update: () => void) => {
        const testWindow = window as Window & {
          viewTransitionCalls?: number;
        };
        testWindow.viewTransitionCalls =
          (testWindow.viewTransitionCalls ?? 0) + 1;
        return original.call(doc, update);
      },
    });
  });

  await page.goto('/');
  const supportsViewTransitions = await page.evaluate(
    () => typeof Reflect.get(document, 'startViewTransition') === 'function'
  );
  test.skip(!supportsViewTransitions, 'Native view transitions are unavailable');

  await waitForHydration(page);
  await page.getByRole('link', { name: 'View all services' }).click();
  await expect(page).toHaveURL('/services');
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (window as Window & { viewTransitionCalls?: number })
            .viewTransitionCalls ?? 0
      )
    )
    .toBeGreaterThan(0);
});

test('find help opens search and finds indexed pages', async ({ page }) => {
  await page.goto('/');
  await waitForHydration(page);
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.getByRole('link', { name: 'Find help', exact: true }).click();
  await expect(page).toHaveURL(/\/search$/);

  const searchInput = page.getByRole('searchbox', {
    name: 'Search pages and service guides',
  });
  await expect(searchInput).toBeVisible();
  await searchInput.fill('emergency');
  const resultLink = page
    .locator('.search-results')
    .getByRole('link', { name: 'Emergency Contacts' });
  await expect(resultLink).toBeVisible({ timeout: 15_000 });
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
  await waitForHydration(page);

  await page.getByRole('button', { name: 'Ablihi ang menu' }).click();
  await page.getByRole('link', { name: 'Pangita og tabang', exact: true }).click();
  await expect(page).toHaveURL(/\/ceb\/search$/);

  const searchInput = page.getByRole('searchbox', {
    name: 'Pangitaa ang mga panid ug giya sa serbisyo',
  });
  await expect(searchInput).toBeVisible();
  await expect(async () => {
    await searchInput.fill('Ubay');
    await expect(searchInput).toHaveValue('Ubay');
  }).toPass();
  const resultLinks = page.locator('.search-results a');
  await expect(resultLinks.first()).toBeVisible({ timeout: 15_000 });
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

test('shared search suggestions support keyboard, screen readers, and mouse', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  await waitForHydration(page);
  const input = page.getByRole('searchbox', {
    name: 'Search pages and service guides',
  });
  await input.fill('delayed');

  const listbox = page.getByRole('listbox', { name: 'Search suggestions' });
  await expect(listbox).toBeVisible({ timeout: 15_000 });
  const options = listbox.getByRole('option');
  await expect(options).toHaveCount(3);
  await expect(options.first()).toContainText(
    'Office of the Municipal Civil Registrar'
  );
  await expect(options.first()).toContainText('Not yet verified');
  await expect(input).toHaveAttribute(
    'aria-controls',
    (await listbox.getAttribute('id')) ?? ''
  );
  expect(await input.getAttribute('aria-activedescendant')).toBeNull();
  await expect(page.locator('.home-search [aria-live="polite"]')).toContainText(
    '3 suggestions available'
  );

  await input.press('ArrowDown');
  await expect(options.nth(0)).toHaveAttribute('aria-selected', 'true');
  const firstOptionId = await options.nth(0).getAttribute('id');
  await expect(input).toHaveAttribute(
    'aria-activedescendant',
    firstOptionId ?? ''
  );

  const axeResults = await new AxeBuilder({ page }).analyze();
  const seriousAxe = axeResults.violations.filter(
    violation =>
      violation.impact === 'serious' || violation.impact === 'critical'
  );
  expect(seriousAxe, 'Serious accessibility violations in suggestions').toEqual(
    []
  );

  await input.press('ArrowDown');
  await expect(options.nth(1)).toHaveAttribute('aria-selected', 'true');
  await input.press('ArrowUp');
  await expect(options.nth(0)).toHaveAttribute('aria-selected', 'true');
  await input.press('Escape');
  await expect(listbox).toHaveCount(0);
  await expect(input).toHaveValue('delayed');

  await input.press('ArrowDown');
  await expect(listbox).toBeVisible();
  await expect(options.nth(0)).toHaveAttribute('aria-selected', 'true');
  const selectedPath = await options.nth(0).getAttribute('data-path');
  expect(selectedPath).toMatch(/^\/services\//);
  await input.press('Enter');
  await expect(page).toHaveURL(selectedPath ?? '/services');
  await expect(page.locator('.service-guide-status')).toContainText(
    'Not yet verified'
  );

  await page.goto('/');
  await waitForHydration(page);
  const mouseInput = page.getByRole('searchbox', {
    name: 'Search pages and service guides',
  });
  await mouseInput.fill('occupancy');
  const mouseListbox = page.getByRole('listbox', {
    name: 'Search suggestions',
  });
  await expect(mouseListbox).toBeVisible({ timeout: 15_000 });
  const expectedPath =
    (await mouseListbox
      .getByRole('option')
      .first()
      .getAttribute('data-path')) ?? '';
  await mouseListbox.getByRole('option').first().click();
  await expect(page).toHaveURL(expectedPath);

  await page.goto('/');
  await waitForHydration(page);
  await page
    .getByRole('searchbox', { name: 'Search pages and service guides' })
    .fill('health');
  const cappedListbox = page.getByRole('listbox', {
    name: 'Search suggestions',
  });
  await expect(cappedListbox).toBeVisible({ timeout: 15_000 });
  await expect(cappedListbox.getByRole('option')).toHaveCount(8);

  await page.goto('/search');
  await waitForHydration(page);
  const pageInput = page.getByRole('searchbox', {
    name: 'Search pages and service guides',
  });
  await pageInput.fill('delayed');
  const pageListbox = page.locator('.search-page .search-suggestions');
  await expect(pageListbox).toBeVisible({ timeout: 15_000 });
  await expect(pageListbox.getByRole('option')).toHaveCount(3);
});

test('search page lists grouped results in order with localized links', async ({
  page,
}) => {
  await page.goto('/search?q=ubay');
  await expect(page.locator('.search-results')).toBeVisible({
    timeout: 15_000,
  });
  const groupKeys = await page
    .locator('.search-result-group')
    .evaluateAll(groups =>
      groups.map(group => group.getAttribute('data-group') ?? '')
    );
  const canonicalOrder = ['services', 'offices', 'barangays', 'pages'];
  expect(groupKeys.length).toBeGreaterThan(1);
  expect(groupKeys).toEqual(
    [...groupKeys].sort(
      (first, second) =>
        canonicalOrder.indexOf(first) - canonicalOrder.indexOf(second)
    )
  );
  expect(groupKeys).toContain('services');
  expect(groupKeys).toContain('offices');
  expect(groupKeys).toContain('pages');
  await expect(
    page.locator('.search-result-group[data-group="services"] h2')
  ).toHaveText('Services');
  const firstServiceItem = page
    .locator('.search-result-group[data-group="services"] .search-result-item')
    .first();
  await expect(firstServiceItem).toContainText('Not yet verified');
  await expect(firstServiceItem.locator('.search-result-meta')).toContainText(
    '·'
  );
  await expect(
    page.locator('.search-result-group[data-group="offices"]')
  ).toContainText('Ubay Tourism Office');
  await expect(
    page
      .locator('.search-result-group[data-group="offices"]')
      .getByRole('link', { name: 'Ubay Tourism Office' })
  ).toHaveAttribute('href', '/government/offices/tourism');
  await expect(
    page.locator('.search-result-group[data-group="pages"] a').first()
  ).toBeVisible();

  await page.goto('/search?q=Poblacion');
  const barangayGroup = page.locator(
    '.search-result-group[data-group="barangays"]'
  );
  await expect(barangayGroup).toBeVisible({ timeout: 15_000 });
  await expect(
    barangayGroup.getByRole('link', { name: 'Poblacion' })
  ).toHaveAttribute('href', '/barangays/poblacion');

  await page.goto('/ceb/search?q=ubay');
  await expect(page.locator('.search-results')).toBeVisible({
    timeout: 15_000,
  });
  await expect(
    page.locator('.search-result-group[data-group="services"] h2')
  ).toHaveText('Mga serbisyo');
  await expect(
    page.locator('.search-result-group[data-group="offices"] h2')
  ).toHaveText('Mga opisina');
  await expect(
    page.locator('.search-result-group[data-group="pages"] h2')
  ).toHaveText('Mga panid');
  const cebHrefs = await page
    .locator('.search-results a')
    .evaluateAll(links => links.map(link => link.getAttribute('href') ?? ''));
  expect(cebHrefs.length).toBeGreaterThan(0);
  for (const href of cebHrefs) {
    expect(href).toMatch(/^\/ceb(\/|$)/);
  }
});

test('shared search submits with Enter locally and header suggestions work on desktop', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/ceb');
  await waitForHydration(page);
  const cebInput = page.getByRole('searchbox', {
    name: 'Pangitaa ang mga panid ug giya sa serbisyo',
  });
  await cebInput.fill('delayed');
  await cebInput.press('Enter');
  await expect(page).toHaveURL(/\/ceb\/search\?q=delayed$/);
  await expect(
    page.getByRole('searchbox', {
      name: 'Pangitaa ang mga panid ug giya sa serbisyo',
    })
  ).toHaveValue('delayed');
  const cebServiceLink = page
    .locator('.search-result-group[data-group="services"] a')
    .first();
  await expect(cebServiceLink).toBeVisible({ timeout: 15_000 });
  await expect(cebServiceLink).toHaveAttribute('href', /^\/ceb\/services\//);

  for (const width of [1280, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await waitForHydration(page);
    const headerInput = page.getByRole('searchbox', {
      name: 'Find help: search Better Ubay',
    });
    await expect(headerInput).toBeVisible();
    const layout = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth,
    }));
    expect(
      layout.scroll,
      `Horizontal overflow at ${width}px`
    ).toBeLessThanOrEqual(layout.viewport);
    if (width !== 1280) continue;

    await headerInput.fill('delayed');
    const headerList = page.locator('.header-search .search-suggestions');
    await expect(headerList).toBeVisible({ timeout: 15_000 });
    const options = headerList.getByRole('option');
    await expect(options).toHaveCount(3);
    await expect(options.first()).toContainText(
      'Office of the Municipal Civil Registrar'
    );
    await expect(options.first()).toContainText('Not yet verified');
    const box = await headerList.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
    }
    await headerInput.press('Enter');
    await expect(page).toHaveURL(/\/search\?q=delayed$/);
    await expect(
      page.getByRole('searchbox', { name: 'Search pages and service guides' })
    ).toHaveValue('delayed');
    await expect(
      page.locator('.search-result-group[data-group="services"]')
    ).toBeVisible();
  }
});

test('service result order matches across home, header, search, and services', async ({
  page,
}) => {
  const queries = ['delayed', 'sanitary', 'mdrrmo'];

  for (const query of queries) {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/');
    await waitForHydration(page);
    await page
      .getByRole('searchbox', { name: 'Search pages and service guides' })
      .fill(query);
    const homeServices = page.locator(
      '.home-search .search-suggestion[data-kind="service"]'
    );
    await expect(homeServices.first()).toBeVisible({ timeout: 15_000 });
    const homePaths = await homeServices.evaluateAll(options =>
      options.map(option => option.getAttribute('data-path') ?? '')
    );
    expect(homePaths.length).toBeGreaterThan(0);

    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    await waitForHydration(page);
    await page
      .getByRole('searchbox', { name: 'Find help: search Better Ubay' })
      .fill(query);
    const headerServices = page.locator(
      '.header-search .search-suggestion[data-kind="service"]'
    );
    await expect(headerServices.first()).toBeVisible({ timeout: 15_000 });
    const headerPaths = await headerServices.evaluateAll(options =>
      options.map(option => option.getAttribute('data-path') ?? '')
    );
    expect(headerPaths).toEqual(homePaths);

    await page.goto(`/search?q=${query}`);
    const searchServices = page.locator(
      '.search-result-group[data-group="services"] .search-result-item a'
    );
    await expect(searchServices.first()).toBeVisible({ timeout: 15_000 });
    const searchPaths = await searchServices.evaluateAll(links =>
      links.map(link => new URL(link.href).pathname)
    );
    expect(searchPaths).toEqual(homePaths);

    await page.goto('/services');
    await waitForHydration(page);
    await page
      .getByRole('searchbox', { name: 'Search services' })
      .fill(query);
    await expect(page.locator('.service-list-item')).toHaveCount(
      homePaths.length
    );
    const servicePaths = await page
      .locator('.service-list-item a')
      .evaluateAll(links => links.map(link => new URL(link.href).pathname));
    expect(servicePaths).toEqual(homePaths);
  }
});

test('language switcher presents reviewed Cebuano copy without draft labels', async ({
  page,
}) => {
  await page.goto('/');
  await waitForHydration(page);
  const switchers = page.locator('.language-switcher');
  await expect(switchers).toHaveCount(1);
  await expect(switchers).toBeVisible();
  await page.locator('.language-trigger').click();
  const menuLink = page.locator('.language-menu a');
  await expect(menuLink).toBeVisible();
  await expect(menuLink).not.toContainText('Draft - not reviewed');
  await expect(menuLink).not.toHaveAttribute(
    'aria-label',
    /draft, not reviewed/i
  );

  await page.goto('/ceb');
  await waitForHydration(page);
  await expect(page.locator('.language-switcher')).toHaveCount(1);
  await expect(page.locator('.language-switcher')).toBeVisible();
  await expect(page.locator('.language-trigger')).not.toContainText(
    'Draft - not reviewed'
  );
});

const accessibleEnglishRoutes = [
  '/',
  '/services',
  '/government',
  '/barangays',
  '/transparency',
  '/about',
  '/sources',
  '/feedback-and-complaints',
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
