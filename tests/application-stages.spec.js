import { expect, test } from '@playwright/test';
import { addApplication, signIn, stageButton } from './application-helpers.js';

test.beforeEach(async ({ page }) => {
  await page.goto('./');
  await signIn(page);
  await addApplication(page, 'Стажёр-аналитик');
  await addApplication(page, 'Аналитик отчётности');
});

async function changeStage(page, vacancy, stage) {
  await stageButton(page, vacancy).click();
  const listbox = page.getByRole('listbox', { name: `Этап отклика «${vacancy}»`, exact: true });
  await listbox.getByRole('option', { name: stage, exact: true }).click();
  await expect(listbox).toBeHidden();
  await expect(stageButton(page, vacancy)).toHaveText(stage);
}

test('сохраняет оба этапа при последовательном изменении двух записей', async ({ page }) => {
  await page.reload();
  await changeStage(page, 'Стажёр-аналитик', 'Техническое интервью');
  await changeStage(page, 'Аналитик отчётности', 'Скрининг с рекрутером');

  await expect.soft(stageButton(page, 'Стажёр-аналитик')).toHaveText('Техническое интервью');
  await expect(stageButton(page, 'Аналитик отчётности')).toHaveText('Скрининг с рекрутером');

  await page.reload();
  await expect(stageButton(page, 'Стажёр-аналитик')).toHaveText('Техническое интервью');
  await expect(stageButton(page, 'Аналитик отчётности')).toHaveText('Скрининг с рекрутером');
});

test('смена этапа первой записи сразу после добавления не удаляет вторую', async ({ page }) => {
  await changeStage(page, 'Стажёр-аналитик', 'Техническое интервью');
  await expect.soft(stageButton(page, 'Аналитик отчётности')).toHaveText('Отклик отправлен');

  await page.reload();
  await expect(stageButton(page, 'Стажёр-аналитик')).toHaveText('Техническое интервью');
  await expect(stageButton(page, 'Аналитик отчётности')).toHaveText('Отклик отправлен');
});
