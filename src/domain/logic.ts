/**
 * 和暦・西暦の純粋な変換（spec.md「変換の仕様」参照）。
 * 境界年（改元の年）は両方の元号を返し、1年は「元年」と表示する。
 */
import { ERAS, MAX_WESTERN_YEAR, MIN_WESTERN_YEAR, type CalcInputs, type Era } from './types';

export interface WarekiYear {
  era: string;
  /** 和暦年（1始まり） */
  year: number;
  /** 「令和8年」「平成元年」形式の表示 */
  label: string;
}

/** 数値文字列を非負の整数として解析する。不正なら null。 */
export function parseYear(value: string): number | null {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const n = Number(trimmed);
  return Number.isSafeInteger(n) ? n : null;
}

/** 和暦年の表示（1年は元年）。 */
export function formatWareki(eraName: string, year: number): string {
  return year === 1 ? `${eraName}元年` : `${eraName}${year}年`;
}

/**
 * 西暦年を和暦に変換する。境界年は両方の元号を古い順に返す。
 * 1868〜2100年の範囲外・不正入力は null。
 */
export function westernToWareki(value: string): WarekiYear[] | null {
  const western = parseYear(value);
  if (western === null || western < MIN_WESTERN_YEAR || western > MAX_WESTERN_YEAR) return null;
  return ERAS.filter((era) => western >= era.startYear && western <= era.endYear).map((era) => {
    const year = western - era.startYear + 1;
    return { era: era.name, year, label: formatWareki(era.name, year) };
  });
}

/** 元号名から定義を引く。未知の元号は null。 */
export function findEra(name: string): Era | null {
  return ERAS.find((era) => era.name === name) ?? null;
}

/** その元号で受け付ける最大の和暦年。未知の元号は null。 */
export function maxEraYear(name: string): number | null {
  const era = findEra(name);
  return era === null ? null : era.endYear - era.startYear + 1;
}

/**
 * 元号と和暦年を西暦年に変換する。
 * 元号の範囲外（明治46年など）・未知の元号・不正入力は null。
 */
export function warekiToWestern(eraName: string, value: string): number | null {
  const era = findEra(eraName);
  const year = parseYear(value);
  if (era === null || year === null || year < 1) return null;
  const western = era.startYear + year - 1;
  return western > era.endYear ? null : western;
}

export interface EraSummary {
  name: string;
  startYear: number;
  endYear: number;
  /** その元号で受け付ける年数（最終年−元年＋1。令和は西暦2100年まで）。 */
  yearCount: number;
  /** 開始日の表示（年月日。明治は旧暦）。 */
  startDateLabel: string;
}

/** 元号ごとの西暦範囲と年数の一覧（古い順）。元号定義は静的なので定数として持つ。 */
export const ERA_SUMMARIES: EraSummary[] = ERAS.map((era) => ({
  name: era.name,
  startYear: era.startYear,
  endYear: era.endYear,
  yearCount: era.endYear - era.startYear + 1,
  startDateLabel: era.startDateLabel,
}));

/** 西暦年から入力一式（西暦・元号・和暦年）を作る。境界年は新しい方の元号を選ぶ。範囲外は null。 */
export function inputsForWesternYear(year: number): CalcInputs | null {
  const wareki = westernToWareki(String(year));
  if (wareki === null) return null;
  const latest = wareki[wareki.length - 1];
  return { westernYear: String(year), era: latest.era, eraYear: String(latest.year) };
}

/** 結果行をコピー用のテキスト（1行に「ラベル: 値」）に整形する。 */
export function formatResultText(rows: { label: string; value: string }[]): string {
  return rows.map((row) => `${row.label}: ${row.value}`).join('\n');
}
