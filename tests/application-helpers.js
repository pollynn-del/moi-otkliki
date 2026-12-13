import { expect } from '@playwright/test';

export async function signIn(page, account = 2) {
  const email = account === 1 ? 'demo@example.com' : 'demo2@example.com';
  const password = account === 1 ? 'Demo123!' : 'Demo234!';
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByLabel('Пароль', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Войти', exact: true }).click();
  await expect(page.getByRole('grid', { name: 'Отклики' })).toBeVisible();
}

export async function addApplication(page, vacancy) {
  await page.getByRole('button', { name: 'Добавить отклик' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Компания').fill('Тестовая компания');
  await dialog.getByLabel('Название вакансии').fill(vacancy);
  await dialog.getByRole('button', { name: 'Сохранить', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(stageButton(page, vacancy)).toHaveText('Отклик отправлен');
}

export function stageButton(page, vacancy) {
  return page.getByRole('button', { name: `Этап отклика «${vacancy}»`, exact: true });
}
