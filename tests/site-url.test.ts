import { describe, expect, it } from 'vitest';
import { getSiteUrl } from '../src/data/siteUrl';

describe('getSiteUrl', () => {
  it('uses SITE_URL when set, including the future domain', () => {
    expect(
      getSiteUrl({ SITE_URL: 'https://betterubay.is-local.org' })
    ).toBe('https://betterubay.is-local.org');
  });

  it('prefers SITE_URL over the Vercel production URL', () => {
    expect(
      getSiteUrl({
        SITE_URL: 'https://betterubay.is-local.org/',
        VERCEL_PROJECT_PRODUCTION_URL: 'better-ubay.vercel.app',
      })
    ).toBe('https://betterubay.is-local.org');
  });

  it('uses the Vercel production URL when SITE_URL is not set', () => {
    expect(
      getSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'better-ubay.vercel.app' })
    ).toBe('https://better-ubay.vercel.app');
  });

  it('falls back to localhost when neither URL is set', () => {
    expect(getSiteUrl({})).toBe('http://localhost:5173');
  });

  it('fails in production when the resolved URL is localhost', () => {
    expect(() => getSiteUrl({ VERCEL_ENV: 'production' })).toThrow(
      /cannot be localhost/
    );
    expect(() =>
      getSiteUrl({
        VERCEL_ENV: 'production',
        SITE_URL: 'http://localhost:5173',
      })
    ).toThrow(/cannot be localhost/);
  });

  it('allows production URLs from SITE_URL or the Vercel variable', () => {
    expect(
      getSiteUrl({
        VERCEL_ENV: 'production',
        SITE_URL: 'https://betterubay.is-local.org',
      })
    ).toBe('https://betterubay.is-local.org');
    expect(
      getSiteUrl({
        VERCEL_ENV: 'production',
        VERCEL_PROJECT_PRODUCTION_URL: 'better-ubay.vercel.app',
      })
    ).toBe('https://better-ubay.vercel.app');
  });

  it('rejects malformed and non-http URLs', () => {
    expect(() => getSiteUrl({ SITE_URL: 'not a url' })).toThrow(
      /Invalid site URL/
    );
    expect(() => getSiteUrl({ SITE_URL: 'ftp://example.test' })).toThrow(
      /must use http or https/
    );
  });
});
