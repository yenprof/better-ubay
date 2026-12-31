export const MUNICIPALITY_POPULATION_2024 = 82_179;
export const MUNICIPALITY_POPULATION_2020 = 81_799;
export const MUNICIPALITY_BARANGAY_COUNT = 44;
export const MUNICIPALITY_LAND_AREA_HECTARES = 25_306.331;
export const MUNICIPALITY_INCOME_CLASS = '1st Class';
export const MUNICIPALITY_PROVINCE = 'Bohol';
export const MUNICIPALITY_REGION = 'Central Visayas';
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