import { sourceSchema, type Source } from '../../domain/schemas';
import { parseModules } from './parse';

const sourceModules = import.meta.glob('/content/sources/*.json', {
  eager: true,
  import: 'default',
});

export function loadSources(): Source[] {
  return parseModules(sourceModules, sourceSchema);
}
