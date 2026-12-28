import type { Official } from '../domain/schemas';

export const PUNONG_BARANGAY_POSITION = 'Punong Barangay';

const NAME_SUFFIXES = new Set(['Jr', 'Jr.', 'Sr', 'Sr.', 'II', 'III', 'IV', 'V']);
const MIDDLE_NAME_PARTICLES = new Set([
  'De',
  'Del',
  'Dela',
  'Las',
  'Los',
  'San',
  'Santa',
  'Sta',
  'Sto',
]);

export function formatPublicOfficialName(name: string): string {
  const commaIndex = name.indexOf(',');
  if (commaIndex === -1) {
    return `Hon. ${name.trim()}`;
  }

  const surname = name.slice(0, commaIndex).trim();
  const givenParts = name
    .slice(commaIndex + 1)
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!surname || givenParts.length === 0) {
    return `Hon. ${name.trim()}`;
  }

  const suffixes = givenParts.filter(part => NAME_SUFFIXES.has(part));
  const nameParts = givenParts.filter(part => !NAME_SUFFIXES.has(part));
  if (nameParts.length < 2) {
    return `Hon. ${givenParts.join(' ')}, ${surname}`;
  }

  let middleStart = nameParts.length - 1;
  if (
    middleStart > 0 &&
    MIDDLE_NAME_PARTICLES.has(nameParts[middleStart - 1] ?? '')
  ) {
    middleStart -= 1;
  }
  const firstNames = nameParts.slice(0, middleStart);
  const middleInitial = (nameParts[middleStart] ?? '').charAt(0).toUpperCase();
  const suffix = suffixes.length > 0 ? ` ${suffixes.join(' ')}` : '';
  if (firstNames.length === 0 || !middleInitial) {
    return `Hon. ${givenParts.join(' ')}, ${surname}`;
  }

  return `Hon. ${firstNames.join(' ')}, ${middleInitial}., ${surname}${suffix}`;
}

export function isMunicipalOfficial(
  official: Pick<Official, 'barangayId'>
): boolean {
  return official.barangayId === null;
}

export function isPunongBarangay(
  official: Pick<Official, 'position'>
): boolean {
  return official.position === PUNONG_BARANGAY_POSITION;
}

export function findPunongBarangay(
  officials: readonly Official[],
  barangayId: string
): Official | null {
  return (
    officials.find(
      official =>
        official.barangayId === barangayId && isPunongBarangay(official)
    ) ?? null
  );
}

export function mapPunongBarangays(
  officials: readonly Official[]
): Map<string, Official> {
  const captains = new Map<string, Official>();
  for (const official of officials) {
    if (official.barangayId !== null && isPunongBarangay(official)) {
      captains.set(official.barangayId, official);
    }
  }
  return captains;
}
