import type { Barangay, Office, Service } from './schemas';
import type { Locale } from '../i18n/locale';

export type SearchResultKind = 'service' | 'office' | 'barangay' | 'page';

export interface StaticSearchPage {
  path: string;
  title: string;
  description: string;
}

export interface SiteSearchResult {
  kind: SearchResultKind;
  id: string;
  title: string;
  path: string;
  description: string;
  officeName?: string;
  categoryLabel?: string;
  isUnverified?: boolean;
  score: number;
}

export interface SiteSearchGroups {
  services: SiteSearchResult[];
  offices: SiteSearchResult[];
  barangays: SiteSearchResult[];
  pages: SiteSearchResult[];
}

export interface SiteSearchResponse {
  groups: SiteSearchGroups;
  flat: SiteSearchResult[];
  total: number;
}

export interface ServiceSearchContext {
  officeNames: ReadonlyMap<string, string>;
  categoryLabels: Readonly<Record<string, string>>;
}

export interface SiteSearchInput {
  query: string;
  services: readonly Service[];
  offices: readonly Office[];
  barangays: readonly Barangay[];
  pages: readonly StaticSearchPage[];
  categoryLabels: Readonly<Record<string, string>>;
  formatBarangayMeta?: (barangay: Barangay) => string;
  locale?: Locale;
}

function serviceTitle(service: Service, locale: Locale | undefined): string {
  return locale === 'ceb' && service.titleCeb ? service.titleCeb : service.title;
}

function serviceSummary(service: Service, locale: Locale | undefined): string {
  return locale === 'ceb' && service.summaryCeb ? service.summaryCeb : service.summary ?? '';
}

interface WeightedField {
  text: string;
  weight: number;
}

interface ScoredItem<T> {
  item: T;
  score: number;
  title: string;
  id: string;
}

/** Lowercase, strip accents and punctuation, and collapse whitespace. */
export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function tokenizeSearchQuery(query: string): string[] {
  const normalized = normalizeSearchText(query);
  if (!normalized) return [];
  return Array.from(new Set(normalized.split(' ')));
}

function matchScore(
  fields: readonly WeightedField[],
  normalizedQuery: string,
  tokens: readonly string[]
): number | null {
  if (!normalizedQuery || tokens.length === 0) return null;

  const normalizedFields = fields.map(field => ({
    text: normalizeSearchText(field.text),
    weight: field.weight,
  }));
  const combined = normalizedFields.map(field => field.text).join(' ');
  if (!tokens.every(token => combined.includes(token))) return null;

  let score = 0;
  for (const field of normalizedFields) {
    if (!field.text) continue;
    let factor = 0;
    if (field.text === normalizedQuery) {
      factor = 4;
    } else if (field.text.startsWith(normalizedQuery)) {
      factor = 3;
    } else if (field.text.includes(normalizedQuery)) {
      factor = 2;
    } else {
      const matchedTokens = tokens.filter(token =>
        field.text.includes(token)
      ).length;
      if (matchedTokens === tokens.length) {
        factor = 1.5;
      } else if (matchedTokens > 0) {
        factor = matchedTokens / tokens.length;
      }
    }
    score += field.weight * factor;
  }

  return score > 0 ? score : null;
}

function compareScored<T>(first: ScoredItem<T>, second: ScoredItem<T>): number {
  if (second.score !== first.score) return second.score - first.score;
  const titleOrder = first.title.localeCompare(second.title);
  if (titleOrder !== 0) return titleOrder;
  return first.id.localeCompare(second.id);
}

function rankItems<T>(
  items: readonly T[],
  getFields: (item: T) => readonly WeightedField[],
  getTitle: (item: T) => string,
  getId: (item: T) => string,
  normalizedQuery: string,
  tokens: readonly string[]
): ScoredItem<T>[] {
  const scored: ScoredItem<T>[] = [];
  for (const item of items) {
    const score = matchScore(getFields(item), normalizedQuery, tokens);
    if (score === null) continue;
    scored.push({
      item,
      score,
      title: getTitle(item),
      id: getId(item),
    });
  }
  scored.sort(compareScored);
  return scored;
}

interface RankedService {
  service: Service;
  score: number;
  officeName: string;
  categoryLabel: string;
}

function rankServiceMatches(
  services: readonly Service[],
  context: ServiceSearchContext,
  normalizedQuery: string,
  tokens: readonly string[]
): RankedService[] {
  const scored = rankItems(
    services,
    service => {
      const officeName = context.officeNames.get(service.officeId) ?? '';
      const categoryLabel =
        context.categoryLabels[service.category] ?? service.category;
      return [
        { text: service.title, weight: 100 },
        { text: officeName, weight: 40 },
        { text: categoryLabel, weight: 30 },
        { text: service.summary ?? '', weight: 15 },
      ];
    },
    service => service.title,
    service => service.id,
    normalizedQuery,
    tokens
  );

  return scored.map(entry => ({
    service: entry.item,
    score: entry.score,
    officeName: context.officeNames.get(entry.item.officeId) ?? '',
    categoryLabel:
      context.categoryLabels[entry.item.category] ?? entry.item.category,
  }));
}

function isUnverifiedRecord(record: {
  status: string;
  verification: string;
}): boolean {
  return record.status === 'draft' || record.verification === 'unverified';
}

/** Ranked service results; an empty query preserves the input order. */
export function searchServices(
  services: readonly Service[],
  context: ServiceSearchContext,
  query: string
): Service[] {
  const normalizedQuery = normalizeSearchText(query);
  const tokens = tokenizeSearchQuery(query);
  if (!normalizedQuery || tokens.length === 0) return services.slice();
  return rankServiceMatches(services, context, normalizedQuery, tokens).map(
    match => match.service
  );
}

export function searchSite(input: SiteSearchInput): SiteSearchResponse {
  const normalizedQuery = normalizeSearchText(input.query);
  const tokens = tokenizeSearchQuery(input.query);

  if (!normalizedQuery || tokens.length === 0) {
    return {
      groups: { services: [], offices: [], barangays: [], pages: [] },
      flat: [],
      total: 0,
    };
  }

  const serviceContext: ServiceSearchContext = {
    officeNames: new Map(
      input.offices.map(office => [office.id, office.name])
    ),
    categoryLabels: input.categoryLabels,
  };
  const services: SiteSearchResult[] = rankServiceMatches(
    input.services,
    serviceContext,
    normalizedQuery,
    tokens
  ).map(match => ({
    kind: 'service',
    id: match.service.id,
    title: serviceTitle(match.service, input.locale),
    path: `/services/${match.service.id}`,
    description: serviceSummary(match.service, input.locale),
    officeName: match.officeName,
    categoryLabel: match.categoryLabel,
    isUnverified: isUnverifiedRecord(match.service),
    score: match.score,
  }));

  const offices: SiteSearchResult[] = rankItems(
    input.offices,
    office => [{ text: office.name, weight: 100 }],
    office => office.name,
    office => office.id,
    normalizedQuery,
    tokens
  ).map(({ item, score }) => ({
    kind: 'office',
    id: item.id,
    title: item.name,
    path: `/government/offices/${item.id}`,
    description: item.address ?? '',
    isUnverified: isUnverifiedRecord(item),
    score,
  }));

  const barangays: SiteSearchResult[] = rankItems(
    input.barangays,
    barangay => [
      { text: barangay.name, weight: 100 },
      { text: barangay.psgcCode, weight: 20 },
    ],
    barangay => barangay.name,
    barangay => barangay.id,
    normalizedQuery,
    tokens
  ).map(({ item, score }) => ({
    kind: 'barangay',
    id: item.id,
    title: item.name,
    path: `/barangays/${item.id}`,
    description:
      input.formatBarangayMeta?.(item) ??
      `${item.psgcCode} · ${item.municipality}`,
    isUnverified: false,
    score,
  }));

  const pages: SiteSearchResult[] = rankItems(
    input.pages,
    page => [
      { text: page.title, weight: 100 },
      { text: page.description, weight: 20 },
    ],
    page => page.title,
    page => page.path,
    normalizedQuery,
    tokens
  ).map(({ item, score }) => ({
    kind: 'page',
    id: item.path,
    title: item.title,
    path: item.path,
    description: item.description,
    isUnverified: false,
    score,
  }));

  const groups: SiteSearchGroups = { services, offices, barangays, pages };
  const flat = [...services, ...offices, ...barangays, ...pages];
  return { groups, flat, total: flat.length };
}
