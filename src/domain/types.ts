/** 和暦・西暦変換の入力。西暦年と、元号＋和暦年を独立に持つ。 */
export interface CalcInputs {
  westernYear: string;
  era: string;
  eraYear: string;
}

/** 元号の定義。startYear は元年の西暦年、endYear は最終年の西暦年（令和は上限2100年）。 */
export interface Era {
  name: string;
  startYear: number;
  endYear: number;
}

export const MIN_WESTERN_YEAR = 1868;
export const MAX_WESTERN_YEAR = 2100;

export const ERAS: Era[] = [
  { name: '明治', startYear: 1868, endYear: 1912 },
  { name: '大正', startYear: 1912, endYear: 1926 },
  { name: '昭和', startYear: 1926, endYear: 1989 },
  { name: '平成', startYear: 1989, endYear: 2019 },
  { name: '令和', startYear: 2019, endYear: MAX_WESTERN_YEAR },
];

export const DEFAULT_INPUTS: CalcInputs = { westernYear: '2026', era: '令和', eraYear: '8' };

/** 初期入力。 */
export function defaultInputs(): CalcInputs {
  return { ...DEFAULT_INPUTS };
}
