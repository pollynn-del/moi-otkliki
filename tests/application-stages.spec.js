import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Email', { exact: true }).fill('demo2@example.com');
  await page.getByLabel('Пароль', { exact: true }).fill('Demo234!');
  await page.getByRole('button', { name: 'Войти', exact: true }).click();
  await addApplication(page, 'Стажёр-аналитик');
  await addApplication(page, 'Аналитик отчётности');
});

async function addApplication(page, vacancy) {
  await page.getByRole('button', { name: 'Добавить отклик' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Компания').fill('Тестовая компания');
  await dialog.getByLabel('Название вакансии').fill(vacancy);
  await dialog.getByRole('button', { name: 'Сохранить', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(stageButton(page, vacancy)).toHaveText('Отклик отправлен');
}

function stageButton(page, vacancy) {
  return page.getByRole('button', { name: `Этап отклика «${vacancy}»`, exact: true });
}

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
