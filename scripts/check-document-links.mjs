import { readdir, readFile, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const root = process.cwd();
const documentsDirectory = join(root, 'content/documents');
const timeoutMs = Number(process.env.DOCUMENT_LINK_TIMEOUT_MS ?? 15000);
const requestHeaders = {
  'user-agent': 'Better-Ubay-Link-Check/1.0',
  accept: 'application/pdf,application/octet-stream,*/*;q=0.8',
};

if (!Number.isInteger(timeoutMs) || timeoutMs <= 0) {
  throw new Error('DOCUMENT_LINK_TIMEOUT_MS must be a positive integer.');
}

function isPublishedDocument(document) {
  return (
    typeof document === 'object' &&
    document !== null &&
    !Array.isArray(document) &&
    document.status === 'published' &&
    (document.supersededBy === null || document.supersededBy === undefined)
  );
}

async function loadPublishedDocuments() {
  let names;
  try {
    names = await readdir(documentsDirectory);
  } catch (error) {
    if (error && error.code === 'ENOENT') return [];
    throw error;
  }

  const documents = [];
  for (const name of names.filter(name => name.endsWith('.json')).sort()) {
    const text = await readFile(join(documentsDirectory, name), 'utf8');
    const parsed = JSON.parse(text);
    if (isPublishedDocument(parsed)) documents.push(parsed);
  }
  return documents;
}

async function fetchWithTimeout(url, options) {
  return fetch(url, {
    ...options,
    redirect: 'follow',
    headers: { ...requestHeaders, ...options.headers },
    signal: AbortSignal.timeout(timeoutMs),
  });
}

async function checkUrl(url) {
  let parsedUrl;
  try {
    parsedUrl = new URL(url);
  } catch {
    return 'invalid URL';
  }
  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    return `unsupported protocol "${parsedUrl.protocol}"`;
  }

  try {
    let response = await fetchWithTimeout(url, { method: 'HEAD' });
    await response.body?.cancel();

    if ([403, 405, 501].includes(response.status)) {
      response = await fetchWithTimeout(url, {
        method: 'GET',
        headers: { range: 'bytes=0-0' },
      });
      await response.body?.cancel();
    }

    if (!response.ok) {
      return `HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ''}`;
    }
    return null;
  } catch (error) {
    if (error && (error.name === 'TimeoutError' || error.name === 'AbortError')) {
      return `timed out after ${timeoutMs}ms`;
    }
    const detail = error?.cause?.code ?? error?.message ?? String(error);
    return `request failed (${detail})`;
  }
}

async function checkFilePath(filePath) {
  try {
    const file = await stat(resolve(root, filePath));
    return file.isFile() ? null : 'path is not a file';
  } catch (error) {
    if (error && (error.code === 'ENOENT' || error.code === 'ENOTDIR')) {
      return 'file does not exist';
    }
    throw error;
  }
}

async function main() {
  const documents = await loadPublishedDocuments();
  let checked = 0;
  let failures = 0;

  for (const document of documents) {
    const id = typeof document.id === 'string' ? document.id : '(missing id)';
    const hasUrl = document.fileUrl !== null && document.fileUrl !== undefined;
    const hasPath =
      document.filePath !== null && document.filePath !== undefined;

    if (!hasUrl && !hasPath) {
      failures += 1;
      checked += 1;
      console.error(`FAIL ${id}: published document has no fileUrl or filePath`);
      continue;
    }

    if (hasUrl) {
      checked += 1;
      const problem =
        typeof document.fileUrl === 'string'
          ? await checkUrl(document.fileUrl)
          : 'fileUrl is not a string';
      if (problem) {
        failures += 1;
        console.error(`FAIL ${id} fileUrl ${String(document.fileUrl)}: ${problem}`);
      }
    }

    if (hasPath) {
      checked += 1;
      const problem =
        typeof document.filePath === 'string'
          ? await checkFilePath(document.filePath)
          : 'filePath is not a string';
      if (problem) {
        failures += 1;
        console.error(`FAIL ${id} filePath ${String(document.filePath)}: ${problem}`);
      }
    }
  }

  if (failures > 0) {
    console.error(`Document link check failed: ${failures} of ${checked} link(s).`);
    process.exitCode = 1;
    return;
  }

  console.log(
    `Document link check passed: ${documents.length} published document(s), ${checked} link(s) checked.`
  );
}

await main();
