import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { RouterProvider, createMemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Service } from '../src/domain/schemas';

const { popularServices } = vi.hoisted(() => ({
  popularServices: [] as Service[],
}));

vi.mock('../src/data/browser/popularServices', () => ({ popularServices }));

import Home from '../src/pages/Home';

const publishedService = {
  id: 'fake-published',
  status: 'published',
  verification: 'community-verified',
  sourceIds: ['fake-source'],
  lastReviewed: '2026-01-01T00:00:00.000Z',
  reviewedBy: 'Fake Human Reviewer',
  reviewEveryDays: 180,
  supersededBy: null,
  title: 'Fake Published Service',
  category: 'Test fixture',
  officeId: 'fake-office',
  whoCanApply: null,
  requirements: null,
  fees: null,
  steps: null,
  processingTime: null,
} as Service;

function renderHome() {
  const router = createMemoryRouter(
    [{ path: '/', element: createElement(Home) }],
    { initialEntries: ['/'] }
  );
  return renderToStaticMarkup(createElement(RouterProvider, { router }));
}

describe('home page popular services', () => {
  beforeEach(() => {
    popularServices.length = 0;
  });

  it('renders curated popular service links', () => {
    popularServices.push(publishedService);
    const html = renderHome();

    expect(html).toContain('Fake Published Service');
    expect(html).toContain('href="/services/fake-published"');
    expect(html).not.toContain('No verified service guides yet');
  });

  it('falls back to the empty state when no popular services are configured', () => {
    const html = renderHome();

    expect(html).toContain('No verified service guides yet');
    expect(html).toContain('href="/services"');
  });
});