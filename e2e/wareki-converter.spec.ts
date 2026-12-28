import { expect, test } from '@playwright/test';

test('タイトルと和暦・西暦変換の結果が表示される', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: '和暦・西暦変換ツール' })).toBeVisible();
  await page.getByLabel('西暦（年）', { exact: true }).fill('1989');
  await expect(page.getByLabel('西暦から和暦への変換結果', { exact: true })).toContainText(
    '昭和64年・平成元年',
  );
  await page.getByLabel('元号', { exact: true }).selectOption('令和');
  await page.getByLabel('和暦年', { exact: true }).fill('8');
  await expect(page.getByLabel('和暦から西暦への変換結果', { exact: true })).toContainText(
    '2026年',
  );
});

test('入力が再読み込みしても残る', async ({ page }) => {
  await page.goto('./');
  await page.getByLabel('西暦（年）', { exact: true }).fill('2000');
  await page.reload();
  await expect(page.getByLabel('西暦（年）', { exact: true })).toHaveValue('2000');
});
