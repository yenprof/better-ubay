import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { describe, expect, it } from 'vitest';

const execFileAsync = promisify(execFile);
const scriptPath = fileURLToPath(
  new URL('../scripts/build-sitemap.mjs', import.meta.url)
);

function cleanEnv(overrides: Record<string, string> = {}) {
  const env = { ...process.env };
  delete env.SITE_URL;
  delete env.VERCEL_PROJECT_PRODUCTION_URL;
  delete env.VERCEL_ENV;
  return { ...env, ...overrides };
}

async function createSiteFixture() {
  const root = await mkdtemp(join(tmpdir(), 'better-ubay-sitemap-'));
  const files = [
    'index.html',
    'about/index.html',
    'services/fake-published/index.html',
    'government/offices/fake-published/index.html',
    'barangays/fake-published/index.html',
    'search/index.html',
    '__spa-fallback.html',
    '404.html',
  ];
  for (const file of files) {
    const fullPath = join(root, 'build/client', file);
    await mkdir(join(fullPath, '..'), { recursive: true });
    await writeFile(fullPath, '<!doctype html><html></html>');
  }
  return root;
}

describe('sitemap builder', () => {
  it('lists prerendered pages using SITE_URL', async () => {
    const root = await createSiteFixture();
    try {
      const { stdout } = await execFileAsync(process.execPath, [scriptPath], {
        cwd: root,
        env: cleanEnv({ SITE_URL: 'https://betterubay.is-local.org' }),
      });
      const sitemap = await readFile(
        join(root, 'build/client/sitemap.xml'),
        'utf8'
      );

      expect(stdout).toContain('Sitemap built: 6 URLs.');
      expect(sitemap).toContain(
        '<loc>https://betterubay.is-local.org/</loc>'
      );
      expect(sitemap).toContain(
        '<loc>https://betterubay.is-local.org/services/fake-published</loc>'
      );
      expect(sitemap).toContain(
        '<loc>https://betterubay.is-local.org/government/offices/fake-published</loc>'
      );
      expect(sitemap).toContain(
        '<loc>https://betterubay.is-local.org/barangays/fake-published</loc>'
      );
      expect(sitemap).not.toContain('__spa-fallback');
      expect(sitemap).not.toContain('404');
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it('uses the Vercel production URL fallback', async () => {
    const root = await createSiteFixture();
    try {
      await execFileAsync(process.execPath, [scriptPath], {
        cwd: root,
        env: cleanEnv({
          VERCEL_PROJECT_PRODUCTION_URL: 'better-ubay.vercel.app',
        }),
      });
      const sitemap = await readFile(
        join(root, 'build/client/sitemap.xml'),
        'utf8'
      );

      expect(sitemap).toContain(
        '<loc>https://better-ubay.vercel.app/</loc>'
      );
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it('uses the localhost fallback outside production', async () => {
    const root = await createSiteFixture();
    try {
      await execFileAsync(process.execPath, [scriptPath], {
        cwd: root,
        env: cleanEnv(),
      });
      const sitemap = await readFile(
        join(root, 'build/client/sitemap.xml'),
        'utf8'
      );

      expect(sitemap).toContain('<loc>http://localhost:5173/</loc>');
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it('fails in production when only the localhost fallback is available', async () => {
    const root = await createSiteFixture();
    try {
      await expect(
        execFileAsync(process.execPath, [scriptPath], {
          cwd: root,
          env: cleanEnv({ VERCEL_ENV: 'production' }),
        })
      ).rejects.toThrow(/cannot be localhost/);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
