import type { Official } from '../domain/schemas';

export const PUNONG_BARANGAY_POSITION = 'Punong Barangay';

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
