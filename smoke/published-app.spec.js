import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { addApplication, stageButton } from '../tests/application-helpers.js';

async function fillCredential(field, value) {
  // Playwright's fill step includes its value in the HTML report.
  await field.evaluate((input, credential) => {
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setValue.call(input, credential);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
}

test('опубликованное приложение сохраняет отклик и демосессию после перезагрузки', async ({ page }) => {
  const { SMOKE_TEST_EMAIL: email, SMOKE_TEST_PASSWORD: password } = process.env;
  if (!email || !password) {
    throw new Error('Set SMOKE_TEST_EMAIL and SMOKE_TEST_PASSWORD for the second demo account.');
  }

  const vacancy = `Смотритель вымышленной обсерватории ${randomUUID()}`;
  const signIn = page.getByRole('button', { name: 'Войти', exact: true });
  const grid = page.getByRole('grid', { name: 'Отклики' });
  const row = grid.getByRole('row').filter({
    has: page.getByRole('button', { name: vacancy, exact: true }),
  });

  try {
    await test.step('Открыть опубликованное приложение', async () => {
      await page.goto('');
      await expect(signIn).toBeVisible();
    });

    await test.step('Войти во второй демоаккаунт', async () => {
      try {
        await fillCredential(page.getByLabel('Email', { exact: true }), email);
        await fillCredential(page.getByLabel('Пароль', { exact: true }), password);
      } catch {
        throw new Error('Не удалось заполнить форму демовхода.');
      }
      await signIn.click();
      await expect(grid).toBeVisible();
      await expect(grid.getByText('Откликов пока нет', { exact: true })).toBeVisible();
    });

    await test.step('Создать отклик и проверить строку', async () => {
      await addApplication(page, vacancy);
      await expect(row).toBeVisible();
    });

    await test.step('Перезагрузить страницу и проверить сессию и отклик', async () => {
      await page.reload();
      await expect(grid).toBeVisible();
      await expect(signIn).toBeHidden();
      await expect(row).toBeVisible();
      await expect(stageButton(row, vacancy)).toHaveText('Отклик отправлен');
    });
  } finally {
    // Close before Playwright can attach a failure snapshot containing the account label.
    await page.close();
  }
});
