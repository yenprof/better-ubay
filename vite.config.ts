import { readdir, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { reactRouter } from '@react-router/dev/vite';
import { isListedRecord } from './src/data/publishFilter';
import { getSiteUrl } from './src/data/siteUrl';

function listedCollectionPlugin(
  name: string,
  virtualId: string,
  relativeDir: string
): Plugin {
  const resolvedId = `\0${virtualId}`;
  const collectionDir = resolve(process.cwd(), relativeDir);

  return {
    name,
    resolveId(id) {
      if (id === virtualId) {
        return resolvedId;
      }
      return null;
    },
    async load(id) {
      if (id !== resolvedId) return null;

      let names: string[];
      try {
        names = await readdir(collectionDir);
      } catch {
        return 'export default [];';
      }

      const listed: unknown[] = [];
      for (const name of names
        .filter(file => file.endsWith('.json'))
        .sort((first, second) => first.localeCompare(second))) {
        const text = await readFile(join(collectionDir, name), 'utf8');
        const parsed: unknown = JSON.parse(text);
        if (
          typeof parsed === 'object' &&
          parsed !== null &&
          !Array.isArray(parsed) &&
          isListedRecord(
            parsed as {
              status: 'draft' | 'published' | 'archived';
              supersededBy?: string | null;
            }
          )
        ) {
          listed.push(parsed);
        }
      }

      return `export default ${JSON.stringify(listed)};`;
    },
    handleHotUpdate(context) {
      if (context.file.startsWith(collectionDir)) {
        const module = context.server.moduleGraph.getModuleById(resolvedId);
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
  plugins: [
    listedCollectionPlugin(
      'listed-offices',
      'virtual:listed-offices',
      'content/offices'
    ),
    listedCollectionPlugin(
      'listed-services',
      'virtual:listed-services',
      'content/services'
    ),
    reactRouter(),
  ],
  define: {
    __SITE_URL__: JSON.stringify(getSiteUrl()),
  },
});
