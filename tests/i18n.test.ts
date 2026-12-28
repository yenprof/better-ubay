import { describe, expect, it } from 'vitest';
import {
  dateLocale,
  formatMessage,
  localeFromPath,
  localizePath,
  stripLocalePrefix,
  switchLocalePath,
} from '../src/i18n/locale';
import { getMessages } from '../src/i18n/messages';
import {
  buildNotFoundMeta,
  buildPageMeta,
  buildRecordMeta,
} from '../src/i18n/seo';

describe('locale helpers', () => {
  it('detects Cebuano routes only under /ceb', () => {
    expect(localeFromPath('/')).toBe('en');
    expect(localeFromPath('/services')).toBe('en');
    expect(localeFromPath('/cebservices')).toBe('en');
    expect(localeFromPath('/services/ceb')).toBe('en');
    expect(localeFromPath('/ceb')).toBe('ceb');
    expect(localeFromPath('/ceb/')).toBe('ceb');
    expect(localeFromPath('/ceb/services')).toBe('ceb');
    expect(localeFromPath('/ceb?category=all')).toBe('ceb');
    expect(localeFromPath('/ceb#main-content')).toBe('ceb');
  });

  it('strips the Cebuano prefix from route paths', () => {
    expect(stripLocalePrefix('/')).toBe('/');
    expect(stripLocalePrefix('/services')).toBe('/services');
    expect(stripLocalePrefix('/ceb')).toBe('/');
    expect(stripLocalePrefix('/ceb/')).toBe('/');
    expect(stripLocalePrefix('/ceb/services')).toBe('/services');
    expect(stripLocalePrefix('/ceb/services?category=all')).toBe('/services');
    expect(stripLocalePrefix('/cebfoo')).toBe('/cebfoo');
  });

  it('prefixes Cebuano paths while preserving query strings and hashes', () => {
    expect(localizePath('/', 'en')).toBe('/');
    expect(localizePath('/services?category=all', 'en')).toBe(
      '/services?category=all'
    );
    expect(localizePath('/', 'ceb')).toBe('/ceb');
    expect(localizePath('/services', 'ceb')).toBe('/ceb/services');
    expect(localizePath('/services?category=all#list', 'ceb')).toBe(
      '/ceb/services?category=all#list'
    );
    expect(localizePath('government/offices/example', 'ceb')).toBe(
      '/ceb/government/offices/example'
    );
  });

  it('maps equivalent locale paths while preserving query strings and hashes', () => {
    expect(switchLocalePath('/about', '?tab=1', '#main', 'en')).toBe(
      '/about?tab=1#main'
    );
    expect(switchLocalePath('/ceb/about', '?tab=1', '#main', 'en')).toBe(
      '/about?tab=1#main'
    );
    expect(switchLocalePath('/about', '', '', 'ceb')).toBe('/ceb/about');
    expect(switchLocalePath('/ceb', '?a=1', '', 'en')).toBe('/?a=1');
    expect(switchLocalePath('/ceb/services', '', '', 'ceb')).toBe(
      '/ceb/services'
    );
  });

  it('interpolates messages and exposes locale date tags', () => {
    expect(
      formatMessage('{count} results for “{query}”.', {
        count: 2,
        query: 'emergency',
      })
    ).toBe('2 results for “emergency”.');
    expect(formatMessage('Hello {missing}', {})).toBe('Hello {missing}');
    expect(dateLocale('en')).toBe('en-PH');
    expect(dateLocale('ceb')).toBe('ceb-PH');
  });
});

describe('localized metadata', () => {
  const siteUrl = 'https://betterubay.is-local.org';

  it('uses the route locale for titles and descriptions', () => {
    for (const locale of ['en', 'ceb'] as const) {
      const pathname = localizePath('/government', locale);
      const expected = getMessages(locale).pages.government.meta;
      const meta = buildPageMeta(pathname, 'government', siteUrl);

      expect(meta).toContainEqual({ title: expected.title });
      expect(meta).toContainEqual({
        name: 'description',
        content: expected.description,
      });
    }
  });

  it('emits absolute alternates for both languages and English x-default', () => {
    for (const pathname of [
      '/government',
      '/government/',
      '/ceb/government',
      '/ceb/government/',
    ]) {
      const meta = buildPageMeta(pathname, 'government', siteUrl);

      expect(meta).toContainEqual({
        tagName: 'link',
        rel: 'alternate',
        hrefLang: 'en',
        href: `${siteUrl}/government`,
      });
      expect(meta).toContainEqual({
        tagName: 'link',
        rel: 'alternate',
        hrefLang: 'ceb',
        href: `${siteUrl}/ceb/government`,
      });
      expect(meta).toContainEqual({
        tagName: 'link',
        rel: 'alternate',
        hrefLang: 'x-default',
        href: `${siteUrl}/government`,
      });
    }
  });

  it('builds localized noindex metadata for unmatched pages', () => {
    const meta = buildNotFoundMeta('/ceb/not-a-real-page', siteUrl);
    const expected = getMessages('ceb').pages.notFound.meta;

    expect(meta).toContainEqual({ title: expected.title });
    expect(meta).toContainEqual({
      name: 'description',
      content: expected.description,
    });
    expect(meta).toContainEqual({ name: 'robots', content: 'noindex' });
    expect(meta).toContainEqual({
      tagName: 'link',
      rel: 'alternate',
      hrefLang: 'en',
      href: `${siteUrl}/not-a-real-page`,
    });
    expect(meta).toContainEqual({
      tagName: 'link',
      rel: 'alternate',
      hrefLang: 'ceb',
      href: `${siteUrl}/ceb/not-a-real-page`,
    });
    expect(meta).toContainEqual({
      tagName: 'link',
      rel: 'alternate',
      hrefLang: 'x-default',
      href: `${siteUrl}/not-a-real-page`,
    });
  });

  it('builds unique record metadata with paired hreflang alternates', () => {
    const meta = buildRecordMeta(
      '/ceb/barangays/fake-barangay',
      'Fake Barangay',
      'Fake test description.',
      siteUrl
    );

    expect(meta).toContainEqual({ title: 'Fake Barangay | Better Ubay' });
    expect(meta).toContainEqual({
      name: 'description',
      content: 'Fake test description.',
    });
    expect(meta).toContainEqual({
      tagName: 'link',
      rel: 'alternate',
      hrefLang: 'en',
      href: `${siteUrl}/barangays/fake-barangay`,
    });
    expect(meta).toContainEqual({
      tagName: 'link',
      rel: 'alternate',
      hrefLang: 'ceb',
      href: `${siteUrl}/ceb/barangays/fake-barangay`,
    });
    expect(meta).toContainEqual({
      tagName: 'link',
      rel: 'alternate',
      hrefLang: 'x-default',
      href: `${siteUrl}/barangays/fake-barangay`,
    });
  });
});
