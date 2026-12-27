import { readdir, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { getSiteUrl } from '../src/data/siteUrl.ts';
import {
  defaultLocale,
  localizePath,
  locales,
  stripLocalePrefix,
} from '../src/i18n/locale.ts';

const siteRoot = join(process.cwd(), 'build/client');

async function collectHtmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectHtmlFiles(fullPath)));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      files.push(fullPath);
    }
  }
  return files;
}

function htmlUrl(relativePath) {
  if (relativePath === 'index.html') return '/';
  if (relativePath.endsWith('/index.html')) {
    return `/${relativePath.slice(0, -'/index.html'.length)}`;
  }
  return `/${relativePath.replace(/\.html$/, '')}`;
}

function escapeXml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function alternateLinks(url, siteUrl) {
  const basePath = stripLocalePrefix(url);
  const links = locales.map(locale => ({
    hreflang: locale,
    href: `${siteUrl}${localizePath(basePath, locale)}`,
  }));
  links.push({
    hreflang: 'x-default',
    href: `${siteUrl}${localizePath(basePath, defaultLocale)}`,
  });
  return links
    .map(
      link =>
        `    <xhtml:link rel="alternate" hreflang="${link.hreflang}" href="${escapeXml(link.href)}"/>`
    )
    .join('\n');
}

async function main() {
  const siteUrl = getSiteUrl();
  const htmlFiles = await collectHtmlFiles(siteRoot);
  const urls = htmlFiles
    .map(filePath => relative(siteRoot, filePath).split(sep).join('/'))
    .filter(
      relativePath =>
        relativePath !== '__spa-fallback.html' && relativePath !== '404.html'
    )
    .map(htmlUrl)
    .sort((first, second) => {
      if (first === '/') return -1;
      if (second === '/') return 1;
      return first.localeCompare(second);
    });

  const entries = urls
    .map(
      url =>
        `  <url>\n    <loc>${escapeXml(`${siteUrl}${url}`)}</loc>\n${alternateLinks(url, siteUrl)}\n  </url>`
    )
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries}\n</urlset>\n`;

  await writeFile(join(siteRoot, 'sitemap.xml'), xml, 'utf8');
  console.log(`Sitemap built: ${urls.length} URLs.`);
}

await main();
