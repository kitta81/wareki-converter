import { describe, expect, it } from 'vitest';
import {
  ERA_SUMMARIES,
  findEra,
  formatResultText,
  formatWareki,
  inputsForWesternYear,
  maxEraYear,
  parseYear,
  warekiToWestern,
  westernToWareki,
} from './logic';

describe('parseYear', () => {
  it('非負の整数文字列を解析する', () => {
    expect(parseYear('2026')).toBe(2026);
    expect(parseYear(' 8 ')).toBe(8);
  });
  it('小数・負数・空・文字は null', () => {
    expect(parseYear('1.5')).toBeNull();
    expect(parseYear('-1')).toBeNull();
    expect(parseYear('')).toBeNull();
    expect(parseYear('abc')).toBeNull();
  });
});

describe('westernToWareki', () => {
  it.each([
    ['1868', ['明治元年']],
    ['1911', ['明治44年']],
    ['1912', ['明治45年', '大正元年']],
    ['1925', ['大正14年']],
    ['1926', ['大正15年', '昭和元年']],
    ['1988', ['昭和63年']],
    ['1989', ['昭和64年', '平成元年']],
    ['2018', ['平成30年']],
    ['2019', ['平成31年', '令和元年']],
    ['2026', ['令和8年']],
    ['2100', ['令和82年']],
  ])('%s年は %j', (input, labels) => {
    expect(westernToWareki(input)?.map((w) => w.label)).toEqual(labels);
  });
  it('範囲外・不正は null', () => {
    expect(westernToWareki('1867')).toBeNull();
    expect(westernToWareki('2101')).toBeNull();
    expect(westernToWareki('')).toBeNull();
    expect(westernToWareki('abc')).toBeNull();
  });
  it('era と year も返す', () => {
    expect(westernToWareki('1989')).toEqual([
      { era: '昭和', year: 64, label: '昭和64年' },
      { era: '平成', year: 1, label: '平成元年' },
    ]);
  });
});

describe('warekiToWestern', () => {
  it.each([
    ['明治', '1', 1868],
    ['明治', '45', 1912],
    ['大正', '1', 1912],
    ['大正', '15', 1926],
    ['昭和', '64', 1989],
    ['平成', '31', 2019],
    ['令和', '1', 2019],
    ['令和', '8', 2026],
    ['令和', '82', 2100],
  ])('%s%s年は西暦%s年', (era, year, western) => {
    expect(warekiToWestern(era, year)).toBe(western);
  });
  it('元号の範囲外・0・未知の元号・不正は null', () => {
    expect(warekiToWestern('明治', '46')).toBeNull();
    expect(warekiToWestern('大正', '16')).toBeNull();
    expect(warekiToWestern('昭和', '65')).toBeNull();
    expect(warekiToWestern('平成', '32')).toBeNull();
    expect(warekiToWestern('令和', '83')).toBeNull();
    expect(warekiToWestern('令和', '0')).toBeNull();
    expect(warekiToWestern('慶応', '1')).toBeNull();
    expect(warekiToWestern('令和', '')).toBeNull();
  });
});

describe('補助関数', () => {
  it('formatWareki は1年を元年と表示する', () => {
    expect(formatWareki('令和', 1)).toBe('令和元年');
    expect(formatWareki('令和', 8)).toBe('令和8年');
  });
  it('findEra / maxEraYear', () => {
    expect(findEra('昭和')?.startYear).toBe(1926);
    expect(findEra('慶応')).toBeNull();
    expect(maxEraYear('明治')).toBe(45);
    expect(maxEraYear('令和')).toBe(82);
    expect(maxEraYear('慶応')).toBeNull();
  });
  it('ERA_SUMMARIES は元号ごとの西暦範囲と年数と開始日を返す', () => {
    expect(ERA_SUMMARIES).toEqual([
      {
        name: '明治',
        startYear: 1868,
        endYear: 1912,
        yearCount: 45,
        startDateLabel: '1868年9月8日（旧暦）',
      },
      {
        name: '大正',
        startYear: 1912,
        endYear: 1926,
        yearCount: 15,
        startDateLabel: '1912年7月30日',
      },
      {
        name: '昭和',
        startYear: 1926,
        endYear: 1989,
        yearCount: 64,
        startDateLabel: '1926年12月25日',
      },
      {
        name: '平成',
        startYear: 1989,
        endYear: 2019,
        yearCount: 31,
        startDateLabel: '1989年1月8日',
      },
      {
        name: '令和',
        startYear: 2019,
        endYear: 2100,
        yearCount: 82,
        startDateLabel: '2019年5月1日',
      },
    ]);
  });
  it('inputsForWesternYear は西暦年から入力一式を作り境界年は新しい元号を選ぶ', () => {
    expect(inputsForWesternYear(2026)).toEqual({ westernYear: '2026', era: '令和', eraYear: '8' });
    expect(inputsForWesternYear(2019)).toEqual({ westernYear: '2019', era: '令和', eraYear: '1' });
    expect(inputsForWesternYear(1989)).toEqual({ westernYear: '1989', era: '平成', eraYear: '1' });
    expect(inputsForWesternYear(1868)).toEqual({ westernYear: '1868', era: '明治', eraYear: '1' });
    expect(inputsForWesternYear(1867)).toBeNull();
    expect(inputsForWesternYear(2101)).toBeNull();
  });
  it('formatResultText はラベル: 値の行にする', () => {
    expect(formatResultText([{ label: '和暦', value: '令和8年' }])).toBe('和暦: 令和8年');
    expect(formatResultText([])).toBe('');
  });
});
