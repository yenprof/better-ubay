import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { afterEach, describe, expect, it } from 'vitest';

const execFileAsync = promisify(execFile);
const scriptPath = fileURLToPath(
  new URL('../scripts/check-freshness.mjs', import.meta.url)
);
const packageRoot = fileURLToPath(new URL('..', import.meta.url));

const roots: string[] = [];

async function makeRoot() {
  const root = await mkdtemp(join(tmpdir(), 'better-ubay-freshness-'));
  roots.push(root);
  return root;
}

async function writeRecord(root, collection, name, record) {
  const directory = join(root, 'content', collection);
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, `${name}.json`), JSON.stringify(record));
}

async function runCheck(args, cwd = packageRoot) {
  return execFileAsync(process.execPath, [scriptPath, ...args], { cwd });
}

afterEach(async () => {
  await Promise.all(
    roots.splice(0).map(root => rm(root, { recursive: true, force: true }))
  );
});

describe('content freshness report', () => {
  it('reports upcoming reviews and ignores unpublished records', async () => {
    const root = await makeRoot();
    await writeRecord(root, 'barangays', 'fake-current', {
      id: 'fake-current',
      status: 'published',
      supersededBy: null,
      lastReviewed: '2026-12-27T12:00:00.000Z',
      reviewEveryDays: 180,
    });
    await writeRecord(root, 'emergency', 'fake-draft', {
      id: 'fake-draft',
      status: 'draft',
      supersededBy: null,
      lastReviewed: '2020-01-01T00:00:00.000Z',
      reviewEveryDays: 180,
    });
    await writeRecord(root, 'officials', 'fake-archived', {
      id: 'fake-archived',
      status: 'archived',
      supersededBy: null,
      lastReviewed: '2020-01-01T00:00:00.000Z',
      reviewEveryDays: 180,
    });
    await writeRecord(root, 'officials', 'fake-superseded', {
      id: 'fake-superseded',
      status: 'published',
      supersededBy: 'fake-current',
      lastReviewed: '2020-01-01T00:00:00.000Z',
      reviewEveryDays: 180,
    });

    const { stdout } = await runCheck([
      '--root',
      root,
      '--today',
      '2026-12-29',
    ]);

    expect(stdout).toContain('Published records: 1');
    expect(stdout).toContain('Overdue: 0');
    expect(stdout).toContain('Due soon: 0');
    expect(stdout).toContain(
      'Next review: barangays/fake-current due 2027-06-25 (in 178 day(s))'
    );
    expect(stdout).toContain(
      'barangays: 1 published, 0 overdue, 0 due soon'
    );
    expect(stdout).toContain(
      'Freshness check passed: no published records overdue.'
    );
  });

  it('fails on overdue published records', async () => {
    const root = await makeRoot();
    await writeRecord(root, 'services', 'fake-service', {
      id: 'fake-service',
      status: 'published',
      supersededBy: null,
      lastReviewed: '2026-01-01T00:00:00.000Z',
      reviewEveryDays: 180,
    });

    const error = await runCheck([
      '--root',
      root,
      '--today',
      '2026-12-29',
    ]).catch(error => error);

    expect(error.code).toBe(1);
    expect(error.stdout).toContain('Overdue: 1');
    expect(error.stdout).toContain(
      'OVERDUE services/fake-service (reviewed 2026-01-01, due 2026-06-30, 182 day(s) overdue)'
    );
    expect(error.stderr).toContain(
      'Freshness check failed: 1 overdue published record(s).'
    );
  });

  it('warns on due-soon records and supports fail-on and window options', async () => {
    const root = await makeRoot();
    await writeRecord(root, 'officials', 'fake-official', {
      id: 'fake-official',
      status: 'published',
      supersededBy: null,
      lastReviewed: '2026-01-01T00:00:00.000Z',
      reviewEveryDays: 180,
    });

    const warning = await runCheck([
      '--root',
      root,
      '--today',
      '2026-06-20',
    ]);
    expect(warning.stdout).toContain('Due soon: 1');
    expect(warning.stdout).toContain(
      'DUE SOON officials/fake-official (reviewed 2026-01-01, due 2026-06-30, in 10 day(s))'
    );
    expect(warning.stdout).toContain(
      'Freshness check passed: no published records overdue; 1 due within 30 days.'
    );

    const outsideWindow = await runCheck([
      '--root',
      root,
      '--today',
      '2026-06-20',
      '--window-days',
      '5',
    ]);
    expect(outsideWindow.stdout).toContain('Due soon: 0');

    const strictError = await runCheck([
      '--root',
      root,
      '--today',
      '2026-06-20',
      '--fail-on',
      'due-soon',
    ]).catch(error => error);
    expect(strictError.code).toBe(1);
    expect(strictError.stderr).toContain(
      'Freshness check failed: 1 record(s) due within 30 days.'
    );

    const reportOnly = await runCheck([
      '--root',
      root,
      '--today',
      '2026-12-29',
      '--fail-on',
      'never',
    ]);
    expect(reportOnly.stdout).toContain('Overdue: 1');
    expect(reportOnly.stdout).toContain(
      'Freshness report complete: 1 overdue published record(s) reported (--fail-on never).'
    );
  });

  it('reports invalid review metadata and fails', async () => {
    const root = await makeRoot();
    await writeRecord(root, 'emergency', 'fake-invalid', {
      id: 'fake-invalid',
      status: 'published',
      supersededBy: null,
      lastReviewed: null,
      reviewEveryDays: 180,
    });

    const error = await runCheck(['--root', root]).catch(error => error);
    expect(error.code).toBe(1);
    expect(error.stdout).toContain(
      'INVALID emergency/fake-invalid: published record needs valid lastReviewed and reviewEveryDays'
    );
    expect(error.stderr).toContain(
      'Freshness check failed: 1 record(s) with invalid review metadata.'
    );
  });

  it('passes against the repository content on 2026-12-29', async () => {
    const { stdout } = await runCheck(['--today', '2026-12-29']);
    expect(stdout).toContain('Published records: 110');
    expect(stdout).toContain('Overdue: 0');
    expect(stdout).toContain(
      'Freshness check passed: no published records overdue.'
    );
  });
});
