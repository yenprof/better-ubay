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

async function writeFileAt(root: string, relativePath: string, content: string) {
  const fullPath = join(root, relativePath);
  await mkdir(join(fullPath, '..'), { recursive: true });
  await writeFile(fullPath, content);
}

describe('search index builder', () => {
  it('indexes prerendered HTML files without adding custom service records', async () => {
    const root = await mkdtemp(join(tmpdir(), 'better-ubay-search-'));
    try {
      await writeFileAt(
        root,
        'build/client/index.html',
        '<!doctype html><html lang="en"><body><main><h1>Fake Home</h1></main></body></html>'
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

      expect(stdout).toContain('Search index built: 2 pages.');
      expect(stdout).not.toContain('service guides');
      const entry = JSON.parse(
        await readFile(
          join(root, 'build/client/pagefind/pagefind-entry.json'),
          'utf8'
        )
      ) as { languages: { en: { page_count: number } } };
      expect(entry.languages.en.page_count).toBe(2);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
