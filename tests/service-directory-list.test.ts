import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import ServiceDirectoryList from '../src/components/ServiceDirectoryList';
import type { Service } from '../src/domain/schemas';

const fixtureServices: Service[] = [
  {
    id: 'fixture-first',
    status: 'published',
    verification: 'community-verified',
    sourceIds: ['fixture-source'],
    lastReviewed: '2026-01-01T00:00:00.000Z',
    reviewedBy: 'Fixture reviewer',
    reviewEveryDays: 180,
    supersededBy: null,
    title: 'Fixture service one',
    summary: 'Apply for a fake document at the fake office.',
    category: 'health',
    officeId: 'fixture-office',
    audience: 'public',
    whoCanApply: null,
    requirements: null,
    fees: null,
    steps: null,
    processingTime: null,
  },
  {
    id: 'fixture-second',
    status: 'draft',
    verification: 'unverified',
    sourceIds: ['fixture-source'],
    lastReviewed: null,
    reviewedBy: null,
    reviewEveryDays: 180,
    supersededBy: null,
    title: 'Fixture service two',
    summary: 'Renew a fake permit.',
    category: 'general-services',
    officeId: 'fixture-office',
    audience: 'staff',
    whoCanApply: null,
    requirements: null,
    fees: null,
    steps: null,
    processingTime: null,
  },
];

function renderServiceList(
  pathname: string,
  options: { includeEmptyOffices?: boolean } = {}
) {
  const officeNames = new Map([
    ['fixture-office', 'Fake Municipal Office'],
    ['empty-office', 'Empty Municipal Office'],
  ]);
  return renderToStaticMarkup(
    createElement(
      MemoryRouter,
      { initialEntries: [pathname] },
      createElement(ServiceDirectoryList, {
        services: fixtureServices,
        officeNames,
        ...options,
      })
    )
  );
}

describe('ServiceDirectoryList', () => {
  it('renders services grouped by office as localized list links with counts, readable labels, audience, and unverified badge', () => {
    const html = renderServiceList('/ceb/services');

    expect(html).toContain('class="service-office-directory"');
    expect(html).toContain('class="service-office-group"');
    expect(html).toContain('<ul class="service-list">');
    expect(html.match(/<li class="service-list-item"/g)).toHaveLength(2);
    expect(html).toContain('href="/ceb/services/fixture-first"');
    expect(html).toContain(
      'href="/ceb/government/offices/fixture-office"'
    );
    expect(html).toContain('Fake Municipal Office');
    expect(html).toContain('2 ka giya sa serbisyo');
    expect(html).toContain('Kahimsog');
    expect(html).toContain('Kasagarang serbisyo');
    expect(html).toContain('LGU staff');
    expect(html).toContain('Fixture service one');
    expect(html).toContain('Apply for a fake document at the fake office.');
    expect(html).toContain('Wala pa mapamatud-i');
  });

  it('includes offices with zero services when requested', () => {
    const html = renderServiceList('/services', { includeEmptyOffices: true });

    expect(html.match(/class="service-office-group"/g)).toHaveLength(2);
    expect(html).toContain('Empty Municipal Office');
    expect(html).toContain('0 service guides');
    expect(html).toContain(
      'No services listed in the Citizen&#x27;s Charter'
    );
  });

  it('hides empty offices when not requested', () => {
    const html = renderServiceList('/services');

    expect(html.match(/class="service-office-group"/g)).toHaveLength(1);
    expect(html).not.toContain('Empty Municipal Office');
  });
});
