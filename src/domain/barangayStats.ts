export const MUNICIPALITY_POPULATION_2024 = 82_179;
export const MUNICIPALITY_BARANGAY_COUNT = 44;
export const MUNICIPALITY_LAND_AREA_SQUARE_KILOMETERS = 335.06;
export const MUNICIPALITY_INCOME_CLASS = '1st Class';
export const CENSUS_REFERENCE_DATE = '2024-07-01';

export function hectaresToSquareKilometers(hectares: number): number {
  return hectares / 100;
}