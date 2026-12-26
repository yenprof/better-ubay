import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { describe, expect, it } from 'vitest';

const execFileAsync = promisify(execFile);
const scriptPath = fileURLToPath(
  new URL('../scripts/build-robots.mjs', import.meta.url)
);

function cleanEnv(overrides: Record<string, string> = {}) {
  const env = { ...process.env };
  delete env.SITE_URL;
  delete env.VERCEL_PROJECT_PRODUCTION_URL;
  delete env.VERCEL_ENV;
  return { ...env, ...overrides };
}

describe('robots builder', () => {
  it('writes the sitemap URL using SITE_URL', async () => {
    const root = await mkdtemp(join(tmpdir(), 'better-ubay-robots-'));
    try {
      await execFileAsync(process.execPath, [scriptPath], {
        cwd: root,
        env: cleanEnv({ SITE_URL: 'https://betterubay.is-local.org' }),
      });
      const robots = await readFile(
        join(root, 'build/client/robots.txt'),
        'utf8'
      );

      expect(robots).toBe(
        'User-agent: *\nAllow: /\n\nSitemap: https://betterubay.is-local.org/sitemap.xml\n'
      );
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it('uses the Vercel production URL fallback', async () => {
    const root = await mkdtemp(join(tmpdir(), 'better-ubay-robots-'));
    try {
      await execFileAsync(process.execPath, [scriptPath], {
        cwd: root,
        env: cleanEnv({
          VERCEL_PROJECT_PRODUCTION_URL: 'better-ubay.vercel.app',
        }),
      });
      const robots = await readFile(
        join(root, 'build/client/robots.txt'),
        'utf8'
      );

      expect(robots).toContain(
        'Sitemap: https://better-ubay.vercel.app/sitemap.xml'
      );
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it('uses the localhost fallback outside production', async () => {
    const root = await mkdtemp(join(tmpdir(), 'better-ubay-robots-'));
    try {
      await execFileAsync(process.execPath, [scriptPath], {
        cwd: root,
        env: cleanEnv(),
      });
      const robots = await readFile(
        join(root, 'build/client/robots.txt'),
        'utf8'
      );

      expect(robots).toContain('Sitemap: http://localhost:5173/sitemap.xml');
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it('fails in production when the URL is localhost', async () => {
    const root = await mkdtemp(join(tmpdir(), 'better-ubay-robots-'));
    try {
      await expect(
        execFileAsync(process.execPath, [scriptPath], {
          cwd: root,
          env: cleanEnv({
            VERCEL_ENV: 'production',
            SITE_URL: 'http://localhost:5173',
          }),
        })
      ).rejects.toThrow(/cannot be localhost/);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
