import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { afterEach, describe, expect, it } from 'vitest';

const execFileAsync = promisify(execFile);
const scriptPath = fileURLToPath(
  new URL('../scripts/check-document-links.mjs', import.meta.url)
);

const sharedDocument = {
  status: 'published',
  supersededBy: null,
  fileUrl: null,
  filePath: null,
};

async function makeRoot() {
  const root = await mkdtemp(join(tmpdir(), 'better-ubay-links-'));
  await mkdir(join(root, 'content/documents'), { recursive: true });
  return root;
}

async function writeDocument(root, name, document) {
  await writeFile(
    join(root, `content/documents/${name}.json`),
    JSON.stringify({ ...sharedDocument, ...document })
  );
}

async function runCheck(root) {
  return execFileAsync(process.execPath, [scriptPath], { cwd: root });
}

const servers = [];
const roots = [];

afterEach(async () => {
  await Promise.all(
    servers.splice(0).map(server => {
      server.closeAllConnections();
      return new Promise(resolveClose => server.close(resolveClose));
    })
  );
  await Promise.all(
    roots.splice(0).map(root => rm(root, { recursive: true, force: true }))
  );
});

describe('document link checker', () => {
  it('passes when there are no listed documents', async () => {
    const root = await makeRoot();
    roots.push(root);
    await writeDocument(root, 'fake-archived', {
      id: 'fake-archived',
      status: 'archived',
      fileUrl: 'not-a-url',
    });

    const { stdout } = await runCheck(root);

    expect(stdout).toContain(
      'Document link check passed: 0 listed document(s), 0 link(s) checked.'
    );
  });

  it('checks reachable URLs, HEAD fallback, local files, includes drafts, and ignores archived or superseded records', async () => {
    const methods = [];
    const server = createServer((request, response) => {
      methods.push(request.method);
      if (request.url === '/fake-document.pdf') {
        if (request.method === 'HEAD') {
          response.writeHead(405).end();
          return;
        }
        response.writeHead(200, { 'content-type': 'application/pdf' }).end('fake');
        return;
      }
      if (request.url === '/fake-head-ok.pdf') {
        response.writeHead(200, { 'content-type': 'application/pdf' }).end();
        return;
      }
      response.writeHead(404).end();
    });
    servers.push(server);
    await new Promise(resolveListen => server.listen(0, '127.0.0.1', resolveListen));
    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}`;

    const root = await makeRoot();
    roots.push(root);
    await mkdir(join(root, 'content/documents'), { recursive: true });
    await writeFile(join(root, 'content/documents/fake-local.pdf'), 'fake pdf');
    await writeDocument(root, 'fake-published', {
      id: 'fake-published',
      fileUrl: `${baseUrl}/fake-document.pdf`,
      filePath: 'content/documents/fake-local.pdf',
    });
    await writeDocument(root, 'fake-head-ok', {
      id: 'fake-head-ok',
      fileUrl: `${baseUrl}/fake-head-ok.pdf`,
    });
    await writeDocument(root, 'fake-draft', {
      id: 'fake-draft',
      status: 'draft',
      filePath: 'content/documents/fake-local.pdf',
    });
    await writeDocument(root, 'fake-superseded', {
      id: 'fake-superseded',
      supersededBy: 'fake-published',
      fileUrl: `${baseUrl}/missing.pdf`,
    });
    await writeDocument(root, 'fake-archived', {
      id: 'fake-archived',
      status: 'archived',
      filePath: 'content/documents/missing.pdf',
    });

    const { stdout } = await runCheck(root);

    expect(stdout).toContain(
      'Document link check passed: 3 listed document(s), 4 link(s) checked.'
    );
    expect(methods.filter(method => method === 'GET')).toHaveLength(1);
    expect(methods.filter(method => method === 'HEAD')).toHaveLength(2);
  });

  it('fails with every broken URL, unsupported URL, and missing local file', async () => {
    const server = createServer((_request, response) => {
      response.writeHead(404, 'Not Found').end();
    });
    servers.push(server);
    await new Promise(resolveListen => server.listen(0, '127.0.0.1', resolveListen));
    const { port } = server.address();

    const root = await makeRoot();
    roots.push(root);
    await writeDocument(root, 'fake-missing', {
      id: 'fake-missing',
      fileUrl: `http://127.0.0.1:${port}/missing.pdf`,
      filePath: 'content/documents/missing.pdf',
    });
    await writeDocument(root, 'fake-protocol', {
      id: 'fake-protocol',
      fileUrl: 'ftp://example.test/fake.pdf',
    });
    await writeDocument(root, 'fake-empty', {
      id: 'fake-empty',
      status: 'draft',
    });

    const error = await runCheck(root).catch(error => error);

    expect(error.code).toBe(1);
    expect(error.stderr).toContain('FAIL fake-missing fileUrl');
    expect(error.stderr).toContain('HTTP 404 Not Found');
    expect(error.stderr).toContain('FAIL fake-missing filePath');
    expect(error.stderr).toContain('file does not exist');
    expect(error.stderr).toContain('unsupported protocol "ftp:"');
    expect(error.stderr).toContain('FAIL fake-empty');
    expect(error.stderr).toContain(
      'Document link check failed: 4 of 4 link(s).'
    );
  });

  it('reports timeouts using DOCUMENT_LINK_TIMEOUT_MS', async () => {
    const server = createServer((_request, response) => {
      setTimeout(() => response.end('late'), 200);
    });
    servers.push(server);
    await new Promise(resolveListen => server.listen(0, '127.0.0.1', resolveListen));
    const { port } = server.address();

    const root = await makeRoot();
    roots.push(root);
    await writeDocument(root, 'fake-slow', {
      id: 'fake-slow',
      fileUrl: `http://127.0.0.1:${port}/slow.pdf`,
    });

    const error = await execFileAsync(process.execPath, [scriptPath], {
      cwd: root,
      env: { ...process.env, DOCUMENT_LINK_TIMEOUT_MS: '25' },
    }).catch(error => error);

    expect(error.code).toBe(1);
    expect(error.stderr).toContain('timed out after 25ms');
  });
});
