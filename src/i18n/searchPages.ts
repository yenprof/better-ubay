import type { StaticSearchPage } from '../domain/search';
import type { Messages } from './messages/en';

export function cleanPageTitle(title: string): string {
  return title.replace(/\s*\|\s*Better Ubay$/, '');
}

export function buildStaticSearchPages(
  messages: Messages
): StaticSearchPage[] {
  const entries = [
    { path: '/', meta: messages.pages.home.meta },
    { path: '/services', meta: messages.pages.services.meta },
    { path: '/government', meta: messages.pages.government.meta },
    { path: '/barangays', meta: messages.pages.barangays.meta },
    { path: '/news', meta: messages.pages.news.meta },
    { path: '/transparency', meta: messages.pages.transparency.meta },
    { path: '/about', meta: messages.pages.about.meta },
    { path: '/sources', meta: messages.pages.sources.meta },
    { path: '/corrections', meta: messages.pages.corrections.meta },
    {
      path: '/feedback-and-complaints',
      meta: messages.pages.feedback.meta,
    },
    { path: '/privacy', meta: messages.pages.privacy.meta },
    {
      path: '/accessibility',
      meta: messages.pages.accessibility.meta,
    },
    { path: '/emergency', meta: messages.pages.emergency.meta },
  ];

  return entries.map(({ path, meta }) => ({
    path,
    title: cleanPageTitle(meta.title),
    description: meta.description,
  }));
}
