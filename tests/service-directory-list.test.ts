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
    status: 'published',
    verification: 'community-verified',
    sourceIds: ['fixture-source'],
    lastReviewed: '2026-01-01T00:00:00.000Z',
    reviewedBy: 'Fixture reviewer',
    reviewEveryDays: 180,
    supersededBy: null,
    title: 'Fixture service two',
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
  return renderToStaticMarkup(
    createElement(
      MemoryRouter,
      { initialEntries: [pathname] },
      createElement(ServiceDirectoryList, { services: fixtureServices })
    )
  );
}

describe('ServiceDirectoryList', () => {
  it('renders services as localized list links with category context', () => {
    const html = renderServiceList('/ceb/services');

    expect(html).toContain('<ul class="service-list">');
    expect(html.match(/<li class="service-list-item"/g)).toHaveLength(2);
    expect(html).toContain('href="/ceb/services/fixture-first"');
    expect(html).toContain('Fixture service one');
    expect(html).toContain('Fixture category');
  });
});
