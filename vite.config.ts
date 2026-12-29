import { readdir, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { reactRouter } from '@react-router/dev/vite';
import { isListedRecord } from './src/data/publishFilter';
import { getSiteUrl } from './src/data/siteUrl';

const LISTED_OFFICES_ID = 'virtual:listed-offices';
const RESOLVED_LISTED_OFFICES_ID = `\0${LISTED_OFFICES_ID}`;

function listedOfficesPlugin(): Plugin {
  const officesDir = resolve(process.cwd(), 'content/offices');

  return {
    name: 'listed-offices',
    resolveId(id) {
      if (id === LISTED_OFFICES_ID) {
        return RESOLVED_LISTED_OFFICES_ID;
      }
      return null;
    },
    async load(id) {
      if (id !== RESOLVED_LISTED_OFFICES_ID) return null;

      let names: string[];
      try {
        names = await readdir(officesDir);
      } catch {
        return 'export default [];';
      }

      const listed: unknown[] = [];
      for (const name of names
        .filter(file => file.endsWith('.json'))
        .sort((first, second) => first.localeCompare(second))) {
        const text = await readFile(join(officesDir, name), 'utf8');
        const parsed: unknown = JSON.parse(text);
        if (
          typeof parsed === 'object' &&
          parsed !== null &&
          !Array.isArray(parsed) &&
          isListedRecord(parsed as { status: 'draft' | 'published' | 'archived'; supersededBy?: string | null })
        ) {
          listed.push(parsed);
        }
      }

      return `export default ${JSON.stringify(listed)};`;
    },
    handleHotUpdate(context) {
      if (context.file.startsWith(officesDir)) {
        const module = context.server.moduleGraph.getModuleById(
          RESOLVED_LISTED_OFFICES_ID
        );
        if (module) {
          context.server.moduleGraph.invalidateModule(module);
          return [module];
        }
      }
      return undefined;
    },
  };
}

export default defineConfig({
  plugins: [listedOfficesPlugin(), reactRouter()],
  define: {
    __SITE_URL__: JSON.stringify(getSiteUrl()),
  },
});
