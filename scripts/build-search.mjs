import { mkdir, readdir, readFile, rm } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import * as pagefind from 'pagefind';

const siteRoot = join(process.cwd(), 'build/client');
const outputPath = join(siteRoot, 'pagefind');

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

  const { index, errors } = await pagefind.createIndex();
  if (!index || errors.length > 0) {
    throw new Error(`Unable to create search index: ${errors.join('; ')}`);
  }

  try {
    let pageCount = 0;

    for (const filePath of htmlFiles) {
      const relativePath = relative(siteRoot, filePath).split(sep).join('/');
      if (
        relativePath === '__spa-fallback.html' ||
        relativePath === '404.html' ||
        relativePath === 'search/index.html'
      ) {
        continue;
      }

      const url = htmlUrl(relativePath);
      const content = await readFile(filePath, 'utf8');
      const result = await index.addHTMLFile({ url, content });
      if (result.errors.length > 0) {
        throw new Error(
          `Unable to index ${relativePath}: ${result.errors.join('; ')}`
        );
      }
      pageCount += 1;
    }

    await rm(outputPath, { recursive: true, force: true });
    await mkdir(outputPath, { recursive: true });
    const writeResult = await index.writeFiles({ outputPath });
    if (writeResult.errors.length > 0) {
      throw new Error(
        `Unable to write search index: ${writeResult.errors.join('; ')}`
      );
    }

    console.log(`Search index built: ${pageCount} pages.`);
  } finally {
    await pagefind.close();
  }
}

await main();
