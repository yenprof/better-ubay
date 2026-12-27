import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { describe, expect, it } from 'vitest';

const execFileAsync = promisify(execFile);
const scriptPath = fileURLToPath(
  new URL('../scripts/build-search.mjs', import.meta.url)
);

interface PagefindEntry {
  languages: Record<string, { page_count: number }>;
}

async function writeFileAt(root: string, relativePath: string, content: string) {
  const fullPath = join(root, relativePath);
  await mkdir(join(fullPath, '..'), { recursive: true });
  await writeFile(fullPath, content);
}

describe('search index builder', () => {
  it('builds isolated English and Cebuano indexes from prerendered HTML', async () => {
    const root = await mkdtemp(join(tmpdir(), 'better-ubay-search-'));
    try {
      await writeFileAt(
        root,
        'build/client/index.html',
        '<!doctype html><html lang="en"><body><main><h1>Fake Home English</h1></main></body></html>'
      );
      await writeFileAt(
        root,
        'build/client/services/fake-published/index.html',
        '<!doctype html><html lang="en"><body><main><h1>Fake Published Service Text</h1></main></body></html>'
      );
      await writeFileAt(
        root,
        'build/client/search/index.html',
        '<!doctype html><html lang="en"><body><main><h1>Fake Search</h1></main></body></html>'
      );
      await writeFileAt(
        root,
        'build/client/ceb/index.html',
        '<!doctype html><html lang="ceb"><body><main><h1>Fake Home Cebuano</h1></main></body></html>'
      );
      await writeFileAt(
        root,
        'build/client/ceb/services/fake-published/index.html',
        '<!doctype html><html lang="ceb"><body><main><h1>Fake Published Serbisyo Cebuano</h1></main></body></html>'
      );
      await writeFileAt(
        root,
        'build/client/ceb/search/index.html',
        '<!doctype html><html lang="ceb"><body><main><h1>Fake Search Cebuano</h1></main></body></html>'
      );
      await writeFileAt(
        root,
        'build/client/__spa-fallback.html',
        '<!doctype html><html lang="en"><body></body></html>'
      );
      await writeFileAt(
        root,
        'build/client/404.html',
        '<!doctype html><html lang="en"><body><h1>Fake Not Found</h1></body></html>'
      );
      await writeFileAt(
        root,
        'content/services/fake-published.json',
        JSON.stringify({ id: 'fake-published', status: 'published' })
      );
      await writeFileAt(
        root,
        'content/services/fake-not-prerendered.json',
        JSON.stringify({ id: 'fake-not-prerendered', status: 'published' })
      );

      const { stdout } = await execFileAsync(process.execPath, [scriptPath], {
        cwd: root,
      });

      expect(stdout).toContain(
        'Search index built: 4 pages (en: 2, ceb: 2).'
      );
      expect(stdout).not.toContain('service guides');

      const enEntry = JSON.parse(
        await readFile(
          join(root, 'build/client/pagefind/en/pagefind-entry.json'),
          'utf8'
        )
      ) as PagefindEntry;
      expect(Object.keys(enEntry.languages)).toEqual(['en']);
      expect(enEntry.languages.en.page_count).toBe(2);

      const cebEntry = JSON.parse(
        await readFile(
          join(root, 'build/client/pagefind/ceb/pagefind-entry.json'),
          'utf8'
        )
      ) as PagefindEntry;
      expect(Object.keys(cebEntry.languages)).toEqual(['ceb']);
      expect(cebEntry.languages.ceb.page_count).toBe(2);

      await expect(
        readFile(
          join(root, 'build/client/pagefind/pagefind-entry.json'),
          'utf8'
        )
      ).rejects.toThrow();
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
