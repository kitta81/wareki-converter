import { beforeEach, describe, expect, it } from 'vitest';
import { INPUTS_KEY, SCHEMA_VERSION, loadInputs, saveInputs } from './storage';
import { defaultInputs } from './types';

describe('storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('保存がなければ初期値を返す', () => {
    expect(loadInputs()).toEqual(defaultInputs());
  });

  it('保存した入力を読み戻せる', () => {
    saveInputs({ westernYear: '1989', era: '平成', eraYear: '1' });
    expect(loadInputs()).toEqual({ westernYear: '1989', era: '平成', eraYear: '1' });
    const raw = JSON.parse(localStorage.getItem(INPUTS_KEY) ?? '{}') as { version: number };
    expect(raw.version).toBe(SCHEMA_VERSION);
  });

  it('壊れたJSON・未知バージョンは初期値として扱う', () => {
    localStorage.setItem(INPUTS_KEY, '{broken');
    expect(loadInputs()).toEqual(defaultInputs());
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({ version: 99, inputs: { westernYear: '1989', era: '平成', eraYear: '1' } }),
    );
    expect(loadInputs()).toEqual(defaultInputs());
  });

  it('形式の違う項目は初期値として読む', () => {
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({
        version: SCHEMA_VERSION,
        inputs: { westernYear: 'abc', era: '慶応', eraYear: 5 },
      }),
    );
    expect(loadInputs()).toEqual(defaultInputs());
  });

  it('inputs がオブジェクトでなければ初期値を返す', () => {
    localStorage.setItem(INPUTS_KEY, JSON.stringify({ version: SCHEMA_VERSION, inputs: null }));
    expect(loadInputs()).toEqual(defaultInputs());
  });
});
