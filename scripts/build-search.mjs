import { mkdir, readdir, readFile, rm } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import * as pagefind from 'pagefind';
import {
  localeFromPath,
  locales,
  stripLocalePrefix,
} from '../src/i18n/locale.ts';

const siteRoot = join(process.cwd(), 'build/client');
const pagefindRoot = join(siteRoot, 'pagefind');

async function collectHtmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'pagefind') continue;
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

async function main() {
  const htmlFiles = await collectHtmlFiles(siteRoot);
  const filesByLocale = new Map(locales.map(locale => [locale, []]));

  for (const filePath of htmlFiles) {
    const relativePath = relative(siteRoot, filePath).split(sep).join('/');
    if (
      relativePath === '__spa-fallback.html' ||
      relativePath === '404.html'
    ) {
      continue;
    }

    const url = htmlUrl(relativePath);
    if (stripLocalePrefix(url) === '/search') continue;

    const locale = localeFromPath(url);
    filesByLocale.get(locale)?.push({ filePath, relativePath, url });
  }

  await rm(pagefindRoot, { recursive: true, force: true });
  await mkdir(pagefindRoot, { recursive: true });

  const counts = new Map(locales.map(locale => [locale, 0]));

  try {
    for (const locale of locales) {
      const { index, errors } = await pagefind.createIndex();
      if (!index || errors.length > 0) {
        throw new Error(`Unable to create search index: ${errors.join('; ')}`);
      }

      let pageCount = 0;
      for (const { filePath, relativePath, url } of
        filesByLocale.get(locale) ?? []) {
        const content = await readFile(filePath, 'utf8');
        const result = await index.addHTMLFile({ url, content });
        if (result.errors.length > 0) {
          throw new Error(
            `Unable to index ${relativePath}: ${result.errors.join('; ')}`
          );
        }
        pageCount += 1;
      }

      const outputPath = join(pagefindRoot, locale);
      const writeResult = await index.writeFiles({ outputPath });
      if (writeResult.errors.length > 0) {
        throw new Error(
          `Unable to write ${locale} search index: ${writeResult.errors.join('; ')}`
        );
      }
      counts.set(locale, pageCount);
    }
  } finally {
    await pagefind.close();
  }

  const totalPages = Array.from(counts.values()).reduce(
    (total, count) => total + count,
    0
  );
  const breakdown = locales
    .map(locale => `${locale}: ${counts.get(locale) ?? 0}`)
    .join(', ');
  console.log(
    `Search index built: ${totalPages} pages (${breakdown}).`
  );
}

await main();
