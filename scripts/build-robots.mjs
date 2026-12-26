import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { getSiteUrl } from '../src/data/siteUrl.ts';

const siteRoot = join(process.cwd(), 'build/client');
const siteUrl = getSiteUrl();

await mkdir(siteRoot, { recursive: true });
await writeFile(
  join(siteRoot, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
  'utf8'
);
console.log('Robots built.');
