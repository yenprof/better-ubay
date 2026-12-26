export interface SiteUrlEnvironment {
  SITE_URL?: string;
  VERCEL_PROJECT_PRODUCTION_URL?: string;
  VERCEL_ENV?: string;
}

function normalizeSiteUrl(value: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`Invalid site URL: "${value}"`);
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error(`Site URL must use http or https: "${value}"`);
  }
  return url.toString().replace(/\/+$/, '');
}

function isLocalhostUrl(value: string): boolean {
  const hostname = new URL(value).hostname.toLowerCase();
  return (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '[::1]'
  );
}

export function getSiteUrl(env: SiteUrlEnvironment = process.env): string {
  const siteUrl = env.SITE_URL?.trim();
  const vercelProjectUrl = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();

  const resolved = siteUrl
    ? normalizeSiteUrl(siteUrl)
    : vercelProjectUrl
      ? normalizeSiteUrl(`https://${vercelProjectUrl}`)
      : 'http://localhost:5173';

  if (env.VERCEL_ENV === 'production' && isLocalhostUrl(resolved)) {
    throw new Error(
      'Site URL cannot be localhost when VERCEL_ENV is production. Set SITE_URL or VERCEL_PROJECT_PRODUCTION_URL.'
    );
  }

  return resolved;
}
