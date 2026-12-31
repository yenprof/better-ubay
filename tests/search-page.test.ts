import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { RouterProvider, createMemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

const { fixtureData } = vi.hoisted(() => ({
  fixtureData: {
    services: [
      {
        id: 'service-a',
        status: 'draft',
        verification: 'unverified',
        title: 'Birth registration',
        summary: 'Register births for Ubay residents.',
        category: 'civil-registry',
        officeId: 'civil-office',
      },
      {
        id: 'service-b',
        status: 'draft',
        verification: 'unverified',
        title: 'Marriage registration',
        summary: 'Register marriages for Ubay residents.',
        category: 'civil-registry',
        officeId: 'civil-office',
      },
    ],
    offices: [
      {
        id: 'civil-office',
        status: 'draft',
        verification: 'unverified',
        name: 'Ubay Civil Registrar Office',
        address: 'Municipal Hall',
      },
    ],
    barangays: [
      {
        id: 'ubay',
        name: 'Ubay',
        psgcCode: '0701246001',
        municipality: 'Ubay',
      },
    ],
  },
}));

vi.mock('../src/data/browser/searchData', () => ({
  loadSearchSourceData: () => fixtureData,
}));

import SearchPage from '../src/pages/SearchPage';

function renderSearchPage(entry: string) {
  const router = createMemoryRouter(
    [{ path: '*', element: createElement(SearchPage) }],
    { initialEntries: [entry] }
  );
  return renderToStaticMarkup(createElement(RouterProvider, { router }));
}

describe('SearchPage grouped results', () => {
  it('renders services, offices, barangays, and pages in order with metadata', () => {
    const html = renderSearchPage('/search?q=Ubay');
    const groups = Array.from(
      html.matchAll(/data-group="([^"]+)"/g),
      match => match[1]
    );
    const serviceHrefs = Array.from(
      html.matchAll(/href="(\/services\/[^"]+)"/g),
      match => match[1]
    );

    expect(groups).toEqual(['services', 'offices', 'barangays', 'pages']);
    expect(serviceHrefs).toEqual([
      '/services/service-a',
      '/services/service-b',
    ]);
    expect(html).toContain('href="/government/offices/civil-office"');
    expect(html).toContain('href="/barangays/ubay"');
    expect(html).toContain('href="/emergency"');
    expect(html).toContain('Civil registry · Ubay Civil Registrar Office');
    expect(html).toContain('Not yet verified');
    expect(html).toContain('Civil registry');
    expect(html).toContain('Services');
    expect(html).toContain('Offices');
    expect(html).toContain('Barangays');
    expect(html).toContain('Pages');
    expect(html.match(/role="status"/g)).toHaveLength(1);
    expect(html).toContain('results for “Ubay”.');
  });

  it('localizes result links and group headings for Cebuano', () => {
    const html = renderSearchPage('/ceb/search?q=Ubay');

    expect(html).toContain('action="/ceb/search"');
    expect(html).toContain('href="/ceb/services/service-a"');
    expect(html).toContain('href="/ceb/services/service-b"');
    expect(html).toContain(
      'href="/ceb/government/offices/civil-office"'
    );
    expect(html).toContain('href="/ceb/barangays/ubay"');
    expect(html).not.toContain('href="/services/service-a"');
    expect(html).toContain('Mga serbisyo');
    expect(html).toContain('Mga opisina');
    expect(html).toContain('Mga barangay');
    expect(html).toContain('Mga panid');
  });

  it('shows a single status and the empty state for unmatched queries', () => {
    const html = renderSearchPage('/search?q=zzzzqqqxxyy');

    expect(html).toContain('No results found');
    expect(html).toContain('No results found for “zzzzqqqxxyy”.');
    expect(html).not.toContain('class="search-results"');
    expect(html).toContain('href="/services"');
    expect(html.match(/role="status"/g)).toHaveLength(1);
  });

  it('shows the idle status before a query is entered', () => {
    const html = renderSearchPage('/search');

    expect(html).toContain(
      'Enter a word or phrase to search verified pages and service guides.'
    );
    expect(html).not.toContain('class="search-results"');
    expect(html.match(/role="status"/g)).toHaveLength(1);
  });
});
