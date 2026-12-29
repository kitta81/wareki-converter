import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { INPUTS_KEY } from './domain/storage';

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('初期値では西暦2026年＝令和8年を両方向に表示する', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: '和暦・西暦変換ツール' })).toBeInTheDocument();
    expect(screen.getByLabelText('西暦から和暦への変換結果')).toHaveTextContent('令和8年');
    expect(screen.getByLabelText('和暦から西暦への変換結果')).toHaveTextContent('2026年');
  });

  it('境界年は両方の元号で表示する', async () => {
    const user = userEvent.setup();
    render(<App />);
    const western = screen.getByLabelText('西暦（年）');
    await user.clear(western);
    await user.type(western, '1912');
    expect(screen.getByLabelText('西暦から和暦への変換結果')).toHaveTextContent(
      '明治45年・大正元年',
    );
  });

  it('入力を変えると結果が更新され、入力が保存される', async () => {
    const user = userEvent.setup();
    render(<App />);
    const eraYear = screen.getByLabelText('和暦年');
    await user.clear(eraYear);
    await user.type(eraYear, '1');
    expect(screen.getByLabelText('和暦から西暦への変換結果')).toHaveTextContent('2019年');
    expect(screen.getByLabelText('和暦から西暦への変換結果')).toHaveTextContent('令和元年');
    const saved = JSON.parse(localStorage.getItem(INPUTS_KEY) ?? '{}') as {
      inputs: { eraYear: string };
    };
    expect(saved.inputs.eraYear).toBe('1');
  });

  it('元号を変えると西暦が変わる', async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({ version: 1, inputs: { westernYear: '2026', era: '昭和', eraYear: '64' } }),
    );
    render(<App />);
    expect(screen.getByLabelText('和暦から西暦への変換結果')).toHaveTextContent('1989年');
    await user.selectOptions(screen.getByLabelText('元号'), '平成');
    expect(screen.getByRole('alert')).toHaveTextContent('平成は1年から31年まで');
  });

  it('範囲外の西暦はエラーと — を表示する', async () => {
    const user = userEvent.setup();
    render(<App />);
    const western = screen.getByLabelText('西暦（年）');
    await user.clear(western);
    await user.type(western, '1800');
    expect(screen.getByRole('alert')).toHaveTextContent('1868年から2100年まで');
    expect(screen.getByLabelText('西暦から和暦への変換結果')).toHaveTextContent('—');
  });

  it('初期値に戻すボタンが働く', async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({ version: 1, inputs: { westernYear: '1900', era: '明治', eraYear: '33' } }),
    );
    render(<App />);
    await user.click(screen.getByRole('button', { name: '初期値に戻す' }));
    expect(screen.getByLabelText('西暦（年）')).toHaveValue(2026);
    expect(screen.getByLabelText('元号')).toHaveValue('令和');
    expect(screen.getByLabelText('和暦年')).toHaveValue(8);
  });

  it('元号ごとの年数一覧を表示する', () => {
    render(<App />);
    const list = screen.getByLabelText('年数一覧');
    expect(list).toHaveTextContent('明治');
    expect(list).toHaveTextContent('1868年〜1912年');
    expect(list).toHaveTextContent('45年分');
    expect(list).toHaveTextContent('大正');
    expect(list).toHaveTextContent('15年分');
    expect(list).toHaveTextContent('昭和');
    expect(list).toHaveTextContent('64年分');
    expect(list).toHaveTextContent('平成');
    expect(list).toHaveTextContent('31年分');
    expect(list).toHaveTextContent('令和');
    expect(list).toHaveTextContent('2019年〜2100年');
    expect(list).toHaveTextContent('82年分');
    expect(list).toHaveTextContent('開始日: 1868年9月8日（旧暦）');
    expect(list).toHaveTextContent('開始日: 1912年7月30日');
    expect(list).toHaveTextContent('開始日: 1926年12月25日');
    expect(list).toHaveTextContent('開始日: 1989年1月8日');
    expect(list).toHaveTextContent('開始日: 2019年5月1日');
  });

  it('今年を入力ボタンで西暦と和暦が今年になる', async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(Date.prototype, 'getFullYear').mockReturnValue(2030);
    try {
      localStorage.setItem(
        INPUTS_KEY,
        JSON.stringify({
          version: 1,
          inputs: { westernYear: '1900', era: '明治', eraYear: '33' },
        }),
      );
      render(<App />);
      await user.click(screen.getByRole('button', { name: '今年を入力' }));
      expect(screen.getByLabelText('西暦（年）')).toHaveValue(2030);
      expect(screen.getByLabelText('元号')).toHaveValue('令和');
      expect(screen.getByLabelText('和暦年')).toHaveValue(12);
      expect(screen.getByLabelText('西暦から和暦への変換結果')).toHaveTextContent('令和12年');
    } finally {
      spy.mockRestore();
    }
  });

  it('結果をコピーすると全行がクリップボードへ入り成功表示になる', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { ...globalThis.navigator, clipboard: { writeText } });
    render(<App />);
    await user.click(
      screen.getByRole('button', { name: 'コピーボタン: 西暦から和暦への変換結果' }),
    );
    expect(await screen.findByText('コピーしました')).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('和暦: 令和8年'));
    vi.unstubAllGlobals();
  });

  it('クリップボードが使えない場合は失敗表示になる', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('navigator', { ...globalThis.navigator, clipboard: undefined });
    render(<App />);
    await user.click(
      screen.getByRole('button', { name: 'コピーボタン: 和暦から西暦への変換結果' }),
    );
    expect(await screen.findByText('コピーできませんでした')).toBeInTheDocument();
    vi.unstubAllGlobals();
  });
});
