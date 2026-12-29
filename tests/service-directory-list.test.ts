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
    category: 'Fixture category',
    officeId: 'fixture-office',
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
    category: 'Another fixture category',
    officeId: 'fixture-office',
    whoCanApply: null,
    requirements: null,
    fees: null,
    steps: null,
    processingTime: null,
  },
];

function renderServiceList(pathname: string) {
  const officeNames = new Map([['fixture-office', 'Fake Municipal Office']]);
  return renderToStaticMarkup(
    createElement(
      MemoryRouter,
      { initialEntries: [pathname] },
      createElement(ServiceDirectoryList, {
        services: fixtureServices,
        officeNames,
      })
    )
  );
}

describe('ServiceDirectoryList', () => {
  it('renders services as localized list links with office, summary, and unverified badge', () => {
    const html = renderServiceList('/ceb/services');

    expect(html).toContain('<ul class="service-list">');
    expect(html.match(/<li class="service-list-item"/g)).toHaveLength(2);
    expect(html).toContain('href="/ceb/services/fixture-first"');
    expect(html).toContain('Fixture service one');
    expect(html).toContain('Fake Municipal Office');
    expect(html).toContain('Apply for a fake document at the fake office.');
    expect(html).toContain('Wala pa mapamatud-i');
  });
});
