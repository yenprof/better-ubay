import type { MetaDescriptor } from 'react-router';
import {
  defaultLocale,
  localeFromPath,
  localizePath,
  locales,
  stripLocalePrefix,
  type Locale,
} from './locale';
import { getMessages, type Messages } from './messages';

const fallbackSiteUrl = 'http://localhost:5173';

export function getPublicSiteUrl(): string {
  return typeof __SITE_URL__ === 'string'
    ? __SITE_URL__.replace(/\/+$/, '')
    : fallbackSiteUrl;
}

export type PageKey = keyof Messages['pages'];

function alternateLinks(
  pathname: string,
  siteUrl: string
): MetaDescriptor[] {
  const strippedPath = stripLocalePrefix(pathname) || '/';
  const basePath =
    strippedPath.length > 1
      ? strippedPath.replace(/\/+$/, '') || '/'
      : strippedPath;
  const links: MetaDescriptor[] = locales.map(locale => ({
    tagName: 'link',
    rel: 'alternate',
    hrefLang: locale,
    href: `${siteUrl}${localizePath(basePath, locale)}`,
  }));
  links.push({
    tagName: 'link',
    rel: 'alternate',
    hrefLang: 'x-default',
    href: `${siteUrl}${localizePath(basePath, defaultLocale)}`,
  });
  return links;
}

export function buildPageMeta(
  pathname: string,
  page: PageKey,
  siteUrl = getPublicSiteUrl()
): MetaDescriptor[] {
  const locale: Locale = localeFromPath(pathname);
  const meta = getMessages(locale).pages[page].meta;
  return [
    { title: meta.title },
    { name: 'description', content: meta.description },
    ...alternateLinks(pathname, siteUrl),
  ];
}

export function buildRecordMeta(
  pathname: string,
  title: string,
  description: string,
  siteUrl = getPublicSiteUrl()
): MetaDescriptor[] {
  return [
    { title: `${title} | Better Ubay` },
    { name: 'description', content: description },
    ...alternateLinks(pathname, siteUrl),
  ];
}

export function buildNotFoundMeta(
  pathname: string,
  siteUrl = getPublicSiteUrl()
): MetaDescriptor[] {
  const locale: Locale = localeFromPath(pathname);
  const meta = getMessages(locale).pages.notFound.meta;
  return [
    { title: meta.title },
    { name: 'description', content: meta.description },
    { name: 'robots', content: 'noindex' },
    ...alternateLinks(pathname, siteUrl),
  ];
}
