import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { RouterProvider, createMemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import SearchBox from '../src/components/SearchBox';
import {
  normalizeSearchText,
  searchServices,
  searchSite,
  tokenizeSearchQuery,
  type StaticSearchPage,
} from '../src/domain/search';
import type { Barangay, Office, Service } from '../src/domain/schemas';
import { cebMessages } from '../src/i18n/messages/ceb';
import { enMessages } from '../src/i18n/messages/en';
import {
  buildStaticSearchPages,
  cleanPageTitle,
} from '../src/i18n/searchPages';

function makeService(
  overrides: Partial<Service> & Pick<Service, 'id' | 'title'>
): Service {
  return {
    status: 'draft',
    verification: 'unverified',
    sourceIds: [],
    lastReviewed: null,
    reviewedBy: null,
    reviewEveryDays: 180,
    supersededBy: null,
    title: overrides.title,
    summary: null,
    category: 'other',
    officeId: 'other-office',
    audience: 'public',
    whoCanApply: null,
    requirements: null,
    fees: null,
    steps: null,
    processingTime: null,
    ...overrides,
  };
}

function makeOffice(
  overrides: Partial<Office> & Pick<Office, 'id' | 'name'>
): Office {
  return {
    status: 'draft',
    verification: 'unverified',
    sourceIds: [],
    lastReviewed: null,
    reviewedBy: null,
    reviewEveryDays: 180,
    supersededBy: null,
    name: overrides.name,
    address: null,
    phone: null,
    email: null,
    website: null,
    parentOfficeId: null,
    barangayIds: [],
    ...overrides,
  };
}

function makeBarangay(
  overrides: Partial<Barangay> & Pick<Barangay, 'id' | 'name'>
): Barangay {
  return {
    status: 'published',
    verification: 'community-verified',
    sourceIds: ['fixture-source'],
    lastReviewed: '2026-01-01T00:00:00.000Z',
    reviewedBy: 'Fixture reviewer',
    reviewEveryDays: 180,
    supersededBy: null,
    name: overrides.name,
    psgcCode: '0701246001',
    municipality: 'Ubay',
    ...overrides,
  };
}

function renderWithRouter(element: ReactElement, pathname = '/') {
  const router = createMemoryRouter([{ path: '*', element }], {
    initialEntries: [pathname],
  });
  return renderToStaticMarkup(createElement(RouterProvider, { router }));
}

describe('search normalization and ranking', () => {
  it('normalizes case, accents, apostrophes, and punctuation', () => {
    expect(normalizeSearchText('  Delayed—Marriage’s Registration!  ')).toBe(
      'delayed marriages registration'
    );
    expect(normalizeSearchText('Barangay Población')).toBe(
      'barangay poblacion'
    );
    expect(tokenizeSearchQuery('Delayed delayed marriage')).toEqual([
      'delayed',
      'marriage',
    ]);
    expect(tokenizeSearchQuery('   ')).toEqual([]);
  });

  it('returns a copy of the input order for an empty service query', () => {
    const services = [
      makeService({ id: 'second', title: 'Second service' }),
      makeService({ id: 'first', title: 'First service' }),
    ];

    const result = searchServices(
      services,
      { officeNames: new Map(), categoryLabels: {} },
      '   '
    );

    expect(result.map(service => service.id)).toEqual(['second', 'first']);
    expect(result).not.toBe(services);
  });

  it('ranks title, category, office, and summary matches in stable order', () => {
    const officeNames = new Map([
      ['health-office', 'Municipal Health Officer'],
    ]);
    const services = [
      makeService({
        id: 'summary-match',
        title: 'Permit processing',
        summary: 'Requires a health clearance.',
      }),
      makeService({
        id: 'office-match',
        title: 'Registrar referral',
        officeId: 'health-office',
      }),
      makeService({
        id: 'category-match',
        title: 'Sanitary inspection',
        category: 'health',
      }),
      makeService({
        id: 'title-match',
        title: 'Health certificate',
      }),
    ];

    const result = searchServices(
      services,
      {
        officeNames,
        categoryLabels: { health: 'Health' },
      },
      'health'
    );

    expect(result.map(service => service.id)).toEqual([
      'title-match',
      'category-match',
      'office-match',
      'summary-match',
    ]);
  });

  it('requires every query token and allows tokens across fields', () => {
    const services = [
      makeService({
        id: 'both-title',
        title: 'Delayed birth registration',
      }),
      makeService({
        id: 'cross-field',
        title: 'Delayed permit',
        summary: 'Birth certificate copy.',
      }),
      makeService({
        id: 'only-delayed',
        title: 'Delayed marriage registration',
      }),
      makeService({
        id: 'only-birth',
        title: 'Birth registration',
      }),
    ];

    const result = searchServices(
      services,
      { officeNames: new Map(), categoryLabels: {} },
      'delayed birth'
    );

    expect(result.map(service => service.id)).toEqual([
      'both-title',
      'cross-field',
    ]);
  });

  it('breaks ties by id and prefers exact titles', () => {
    const sameTitle = [
      makeService({ id: 'b-service', title: 'Marriage licence' }),
      makeService({ id: 'a-service', title: 'Marriage licence' }),
    ];
    const exactTitle = [
      makeService({
        id: 'longer-title',
        title: 'Marriage licence copy',
      }),
      makeService({ id: 'exact-title', title: 'Marriage licence' }),
    ];

    const context = { officeNames: new Map(), categoryLabels: {} };
    expect(
      searchServices(sameTitle, context, 'marriage').map(s => s.id)
    ).toEqual(['a-service', 'b-service']);
    expect(
      searchServices(exactTitle, context, 'marriage licence').map(s => s.id)
    ).toEqual(['exact-title', 'longer-title']);
  });
});

describe('site search groups', () => {
  const siteServices = [
    makeService({
      id: 'service-a',
      title: 'Birth registration',
      summary: 'Register births for Ubay residents.',
      category: 'civil-registry',
      officeId: 'civil-office',
    }),
    makeService({
      id: 'service-b',
      title: 'Marriage registration',
      summary: 'Register marriages for Ubay residents.',
      category: 'civil-registry',
      officeId: 'civil-office',
      status: 'published',
      verification: 'community-verified',
      sourceIds: ['fixture-source'],
      lastReviewed: '2026-01-01T00:00:00.000Z',
      reviewedBy: 'Fixture reviewer',
    }),
  ];
  const siteOffices = [
    makeOffice({
      id: 'civil-office',
      name: 'Ubay Civil Registrar Office',
      address: 'Municipal Hall',
    }),
  ];
  const siteBarangays = [
    makeBarangay({
      id: 'ubay',
      name: 'Ubay',
      psgcCode: '0701246001',
    }),
  ];
  const pages: StaticSearchPage[] = [
    {
      path: '/emergency',
      title: 'Emergency Contacts',
      description: 'Emergency hotlines for Ubay residents.',
    },
  ];

  it('returns services, offices, barangays, and pages in that group order', () => {
    const response = searchSite({
      query: 'Ubay',
      services: siteServices,
      offices: siteOffices,
      barangays: siteBarangays,
      pages,
      categoryLabels: { 'civil-registry': 'Civil registry' },
      formatBarangayMeta: barangay =>
        `PSGC ${barangay.psgcCode} · ${barangay.municipality}`,
    });

    expect(Object.keys(response.groups)).toEqual([
      'services',
      'offices',
      'barangays',
      'pages',
    ]);
    expect(response.groups.services.map(result => result.id)).toEqual([
      'service-a',
      'service-b',
    ]);
    expect(response.groups.offices.map(result => result.id)).toEqual([
      'civil-office',
    ]);
    expect(response.groups.barangays.map(result => result.id)).toEqual([
      'ubay',
    ]);
    expect(response.groups.pages.map(result => result.path)).toEqual([
      '/emergency',
    ]);
    expect(response.flat.map(result => result.kind)).toEqual([
      'service',
      'service',
      'office',
      'barangay',
      'page',
    ]);
    expect(response.total).toBe(5);

    const [firstService, secondService] = response.groups.services;
    expect(firstService).toMatchObject({
      path: '/services/service-a',
      officeName: 'Ubay Civil Registrar Office',
      categoryLabel: 'Civil registry',
      isUnverified: true,
    });
    expect(secondService).toMatchObject({
      path: '/services/service-b',
      isUnverified: false,
    });
    expect(response.groups.offices[0]).toMatchObject({
      path: '/government/offices/civil-office',
      description: 'Municipal Hall',
      isUnverified: true,
    });
    expect(response.groups.barangays[0]).toMatchObject({
      path: '/barangays/ubay',
      description: 'PSGC 0701246001 · Ubay',
    });
    expect(response.groups.pages[0]).toMatchObject({
      path: '/emergency',
      description: 'Emergency hotlines for Ubay residents.',
    });
  });

  it('returns empty groups for blank queries even with a short token', () => {
    const response = searchSite({
      query: '   ',
      services: siteServices,
      offices: siteOffices,
      barangays: siteBarangays,
      pages,
      categoryLabels: {},
    });

    expect(response.total).toBe(0);
    expect(response.flat).toEqual([]);
    expect(response.groups).toEqual({
      services: [],
      offices: [],
      barangays: [],
      pages: [],
    });
  });
});

describe('static search pages', () => {
  it('builds localized page entries without the search page itself', () => {
    const enPages = buildStaticSearchPages(enMessages);
    const cebPages = buildStaticSearchPages(cebMessages);

    expect(cleanPageTitle('Barangays | Better Ubay')).toBe('Barangays');
    expect(enPages.map(page => page.path)).toContain('/emergency');
    expect(enPages.map(page => page.path)).toContain(
      '/feedback-and-complaints'
    );
    expect(enPages.map(page => page.path)).not.toContain('/search');
    expect(enPages.every(page => !page.path.startsWith('/ceb'))).toBe(true);
    expect(enPages.find(page => page.path === '/emergency')).toEqual({
      path: '/emergency',
      title: 'Emergency Contacts',
      description: enMessages.pages.emergency.meta.description,
    });
    expect(cebPages).toHaveLength(enPages.length);
    expect(
      cebPages.find(page => page.path === '/emergency')?.description
    ).toBe(cebMessages.pages.emergency.meta.description);
  });
});

describe('SearchBox markup', () => {
  it('renders the shared hero search form in English', () => {
    const html = renderWithRouter(
      createElement(SearchBox, {
        variant: 'hero',
        label: enMessages.searchPage.formLabel,
        placeholder: enMessages.searchPage.placeholder,
      })
    );

    expect(html).toContain('class="home-search"');
    expect(html).toContain('action="/search"');
    expect(html).toContain('method="get"');
    expect(html).toContain('role="search"');
    expect(html).toContain('type="search"');
    expect(html).toContain('name="q"');
    expect(html).toContain('aria-autocomplete="list"');
    expect(html).toContain(enMessages.searchPage.formLabel);
    expect(html).toContain('<span>Search</span>');
    expect(html).toContain('aria-live="polite"');
    expect(html).not.toContain('role="listbox"');
  });

  it('uses the Cebuano locale action and labels', () => {
    const html = renderWithRouter(
      createElement(SearchBox, {
        variant: 'hero',
        label: cebMessages.searchPage.formLabel,
        placeholder: cebMessages.searchPage.placeholder,
      }),
      '/ceb'
    );

    expect(html).toContain('action="/ceb/search"');
    expect(html).toContain(cebMessages.searchPage.formLabel);
    expect(html).toContain('<span>Pagpangita</span>');
  });

  it('renders compact header and directory variants with accessible labels', () => {
    const headerHtml = renderWithRouter(
      createElement(SearchBox, {
        variant: 'header',
        label: enMessages.header.findHelpAriaLabel,
        placeholder: enMessages.header.findHelp,
      })
    );
    expect(headerHtml).toContain('class="visually-hidden"');
    expect(headerHtml).toContain(enMessages.header.findHelpAriaLabel);
    expect(headerHtml).toContain('class="header-search-control"');
    expect(headerHtml).toContain('aria-label="Search"');

    const directoryHtml = renderWithRouter(
      createElement(SearchBox, {
        variant: 'directory',
        label: enMessages.servicesPage.searchLabel,
        placeholder: enMessages.servicesPage.searchPlaceholder,
        inputId: 'service-search-input',
        value: 'delayed',
        onValueChange: () => undefined,
      })
    );
    expect(directoryHtml).toContain('id="service-search-input"');
    expect(directoryHtml).toContain('class="service-search-field"');
    expect(directoryHtml).toContain('class="service-search-box"');
    expect(directoryHtml).toContain(enMessages.servicesPage.searchLabel);
    expect(directoryHtml).toContain('value="delayed"');
    expect(directoryHtml).not.toContain('<button');
  });
});
