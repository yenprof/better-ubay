export const locales = ['en', 'ceb'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';

export const cebuanoPrefix = '/ceb';

export function localeFromPath(pathname: string): Locale {
  const path = pathname.split(/[?#]/, 1)[0] ?? '/';
  return path === cebuanoPrefix || path.startsWith(`${cebuanoPrefix}/`)
    ? 'ceb'
    : 'en';
}

export function stripLocalePrefix(pathname: string): string {
  const path = pathname.split(/[?#]/, 1)[0] ?? '/';
  if (path === cebuanoPrefix || path === `${cebuanoPrefix}/`) return '/';
  if (path.startsWith(`${cebuanoPrefix}/`)) {
    return path.slice(cebuanoPrefix.length) || '/';
  }
  return path || '/';
}

export function localizePath(path: string, locale: Locale): string {
  if (locale === defaultLocale) return path;

  const match = /^([^?#]*)([?#].*)?$/.exec(path);
  const basePath = match?.[1] || '/';
  const suffix = match?.[2] ?? '';

  if (basePath === '/') return `${cebuanoPrefix}${suffix}`;
  const normalizedPath = basePath.startsWith('/')
    ? basePath
    : `/${basePath}`;
  return `${cebuanoPrefix}${normalizedPath}${suffix}`;
}

export function switchLocalePath(
  pathname: string,
  search: string,
  hash: string,
  locale: Locale
): string {
  const basePath = stripLocalePrefix(pathname) || '/';
  return `${localizePath(basePath, locale)}${search}${hash}`;
}

export function dateLocale(locale: Locale): string {
  return locale === 'ceb' ? 'ceb-PH' : 'en-PH';
}

export function formatMessage(
  template: string,
  values: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = values[key];
    return value === undefined ? match : String(value);
  });
}
