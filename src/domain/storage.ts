import { ERAS, defaultInputs, type CalcInputs } from './types';

/**
 * 和暦・西暦変換の入力を localStorage に保存する（spec.md「保存仕様」参照）。
 * 変換結果は保存しない。
 */
export const INPUTS_KEY = 'wareki-converter-inputs';
export const SCHEMA_VERSION = 1;

const DIGITS_PATTERN = /^\d+$/;

function normalizeInputs(value: unknown): CalcInputs {
  const fallback = defaultInputs();
  if (typeof value !== 'object' || value === null) return fallback;
  const record = value as Record<string, unknown>;
  return {
    westernYear:
      typeof record.westernYear === 'string' && DIGITS_PATTERN.test(record.westernYear)
        ? record.westernYear
        : fallback.westernYear,
    era:
      typeof record.era === 'string' && ERAS.some((era) => era.name === record.era)
        ? record.era
        : fallback.era,
    eraYear:
      typeof record.eraYear === 'string' && DIGITS_PATTERN.test(record.eraYear)
        ? record.eraYear
        : fallback.eraYear,
  };
}

export function loadInputs(): CalcInputs {
  try {
    const raw = localStorage.getItem(INPUTS_KEY);
    if (!raw) return defaultInputs();
    const parsed = JSON.parse(raw) as { version?: unknown; inputs?: unknown };
    if (parsed.version !== SCHEMA_VERSION) return defaultInputs();
    return normalizeInputs(parsed.inputs);
  } catch {
    return defaultInputs();
  }
}

export function saveInputs(inputs: CalcInputs): void {
  try {
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({ version: SCHEMA_VERSION, inputs: normalizeInputs(inputs) }),
    );
  } catch {
    // 保存できなくても変換自体は続けられるよう、例外は握りつぶす
  }
}
