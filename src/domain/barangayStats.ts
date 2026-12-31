export const MUNICIPALITY_POPULATION_2024 = 82_179;
export const MUNICIPALITY_POPULATION_2020 = 81_799;
export const MUNICIPALITY_BARANGAY_COUNT = 44;
export const MUNICIPALITY_LAND_AREA_SQUARE_KILOMETERS = 335.06;
export const MUNICIPALITY_INCOME_CLASS = '1st Class';
export const CENSUS_REFERENCE_DATE = '2024-07-01';

export function populationChange(
  previous: number,
  current: number
): number {
  return current - previous;
}

export function populationChangePercent(
  previous: number,
  current: number
): number {
  if (previous === 0) return 0;
  return ((current - previous) / previous) * 100;
}

export function hectaresToSquareKilometers(hectares: number): number {
  return hectares / 100;
}