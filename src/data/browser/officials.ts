import { officialSchema, type Official } from '../../domain/schemas';
import { isPublishedRecord } from '../publishFilter';
import { parseModules } from './parse';

const officialModules = import.meta.glob('/content/officials/*.json', {
  eager: true,
  import: 'default',
});

export function loadPublishedOfficials(): Official[] {
  return parseModules(officialModules, officialSchema)
    .filter(isPublishedRecord)
    .sort((first, second) => first.name.localeCompare(second.name));
}
