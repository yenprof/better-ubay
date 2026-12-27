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
  const sitePages = [
    'index.html',
    'about/index.html',
    'services/fake-published/index.html',
    'government/offices/fake-published/index.html',
    'barangays/fake-published/index.html',
    'search/index.html',
  ];
  const files = [
    ...sitePages,
    ...sitePages.map(page =>
      page === 'index.html' ? 'ceb/index.html' : `ceb/${page}`
    ),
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
  it('lists prerendered pages with paired alternates using SITE_URL', async () => {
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

      expect(stdout).toContain('Sitemap built: 12 URLs.');
      expect(sitemap).toContain(
        'xmlns:xhtml="http://www.w3.org/1999/xhtml"'
      );
      expect(sitemap).toContain(
        '<loc>https://betterubay.is-local.org/</loc>'
      );
      expect(sitemap).toContain(
        '<loc>https://betterubay.is-local.org/ceb</loc>'
      );
      expect(sitemap).toContain(
        '<loc>https://betterubay.is-local.org/services/fake-published</loc>'
      );
      expect(sitemap).toContain(
        '<loc>https://betterubay.is-local.org/ceb/services/fake-published</loc>'
      );
      expect(sitemap).toContain(
        '<loc>https://betterubay.is-local.org/government/offices/fake-published</loc>'
      );
      expect(sitemap).toContain(
        '<loc>https://betterubay.is-local.org/ceb/government/offices/fake-published</loc>'
      );
      expect(sitemap).toContain(
        '<xhtml:link rel="alternate" hreflang="en" href="https://betterubay.is-local.org/services/fake-published"/>'
      );
      expect(sitemap).toContain(
        '<xhtml:link rel="alternate" hreflang="ceb" href="https://betterubay.is-local.org/ceb/services/fake-published"/>'
      );
      expect(sitemap).toContain(
        '<xhtml:link rel="alternate" hreflang="x-default" href="https://betterubay.is-local.org/services/fake-published"/>'
      );
      expect(sitemap).toContain(
        '<xhtml:link rel="alternate" hreflang="ceb" href="https://betterubay.is-local.org/ceb"/>'
      );
      expect(sitemap.match(/<url>/g)).toHaveLength(12);
      expect(sitemap.match(/<xhtml:link /g)).toHaveLength(36);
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
