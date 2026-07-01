// Reglas de categorías de la Federación (Máster individual y por relevos).

const RANGOS_INDIVIDUAL: Array<{ min: number; max: number; label: string }> = [
  { min: 0, max: 19, label: 'Júnior' },
  { min: 20, max: 24, label: 'Pre-Master' },
  { min: 25, max: 29, label: 'A (25-29)' },
  { min: 30, max: 34, label: 'B (30-34)' },
  { min: 35, max: 39, label: 'C (35-39)' },
  { min: 40, max: 44, label: 'D (40-44)' },
  { min: 45, max: 49, label: 'E (45-49)' },
  { min: 50, max: 54, label: 'F (50-54)' },
  { min: 55, max: 59, label: 'G (55-59)' },
  { min: 60, max: 64, label: 'H (60-64)' },
  { min: 65, max: 69, label: 'I (65-69)' },
  { min: 70, max: 74, label: 'J (70-74)' },
  { min: 75, max: 79, label: 'K (75-79)' },
  { min: 80, max: 84, label: 'L (80-84)' }
];

const RANGOS_RELEVO: Array<{ min: number; max: number; label: string }> = [
  { min: 100, max: 119, label: '100-119' },
  { min: 120, max: 159, label: '120-159' },
  { min: 160, max: 199, label: '160-199' },
  { min: 200, max: 239, label: '200-239' },
  { min: 240, max: 279, label: '240-279' },
  { min: 280, max: 319, label: '280-319' },
  { min: 320, max: 359, label: '320-359' }
];

export const getCurrentYear = (): number => new Date().getFullYear();

export const getAge = (birthYear: number): number => getCurrentYear() - birthYear;

export const individualCategory = (age: number): string => {
  const rango = RANGOS_INDIVIDUAL.find((r) => age >= r.min && age <= r.max);
  return rango ? rango.label : `M+ (${age})`;
};

export const relayCategory = (sumEdad: number): string => {
  const rango = RANGOS_RELEVO.find((r) => sumEdad >= r.min && sumEdad <= r.max);
  return rango ? rango.label : sumEdad < 100 ? 'Sub100' : '360+';
};
