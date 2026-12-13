import { expect, test } from '@playwright/test';
import { addApplication, signIn, stageButton } from './application-helpers.js';

const sessionKey = 'moi-otkliki.demo-session';
const legacyKey = 'moi-otkliki.applications';
const firstKey = `${legacyKey}.demo-1`;
const secondKey = `${legacyKey}.demo-2`;
const oldRecord = {
  id: 'legacy-test',
  company: 'Вымышленная станция',
  vacancy: 'Хранитель архива «Орион»',
  stage: 'Отклик отправлен',
};

async function writeStorage(page, values) {
  await page.evaluate((entries) => {
    for (const [key, value] of Object.entries(entries)) localStorage.setItem(key, value);
  }, values);
}

function readStorage(page, key) {
  return page.evaluate((name) => localStorage.getItem(name), key);
}

function button(root, name) {
  return root.getByRole('button', { name, exact: true });
}

function grid(page) {
  return page.getByRole('grid', { name: 'Отклики' });
}

async function signOut(page) {
  await button(page, 'Выйти').click();
  await button(page.getByRole('dialog'), 'Выйти').click();
  await expect(button(page, 'Войти')).toBeVisible();
}

test('повреждённая дата блокирует загрузку и миграцию без изменения хранилища', async ({ page }) => {
  await page.goto('./');
  const corrupt = JSON.stringify([{ ...oldRecord, dueOn: '2025-02-29' }]);
  await writeStorage(page, { [legacyKey]: corrupt, [sessionKey]: 'active' });

  await page.reload();
  await expect(page.getByRole('alert')).toHaveText(/Сохранённые отклики повреждены/);
  await expect(grid(page)).toHaveCount(0);
  expect(await readStorage(page, legacyKey)).toBe(corrupt);
  expect(await readStorage(page, firstKey)).toBeNull();
  expect(await readStorage(page, sessionKey)).toBe('active');

  const wrongType = JSON.stringify([{ ...oldRecord, appliedOn: 42 }]);
  await writeStorage(page, { [firstKey]: wrongType });
  await button(page, 'Повторить').click();
  await expect(page.getByRole('alert')).toHaveText(/Сохранённые отклики повреждены/);
  expect(await readStorage(page, firstKey)).toBe(wrongType);
  expect(await readStorage(page, legacyKey)).toBe(corrupt);
});

test('переносит старую запись без необязательных полей и восстанавливает сессию', async ({ page }) => {
  await page.goto('./');
  const original = JSON.stringify([oldRecord]);
  await writeStorage(page, { [legacyKey]: original, [sessionKey]: 'active' });
  await page.reload();

  await expect(button(grid(page), oldRecord.vacancy)).toBeVisible();
  expect(await readStorage(page, firstKey)).toBe(original);
  expect(await readStorage(page, legacyKey)).toBe(original);
  expect(await readStorage(page, sessionKey)).toBe('demo-1');
  expect(await readStorage(page, secondKey)).toBeNull();

  await button(grid(page), oldRecord.vacancy).click();
  const dialog = page.getByRole('dialog');
  await button(dialog, 'Редактировать').click();
  await expect(dialog.getByLabel('Дедлайн', { exact: true })).toHaveValue('');
  await expect(dialog.getByLabel('Сопроводительное письмо')).toHaveValue('');
});

test('выход в соседней вкладке закрывает таблицу и окно редактирования', async ({ page, context }) => {
  await page.goto('./');
  await signIn(page);
  const title = 'Механик вымышленного шаттла «Восход»';
  await addApplication(page, title);
  const neighbor = await context.newPage();
  await neighbor.goto(page.url());

  await button(grid(neighbor), title).click();
  const dialog = neighbor.getByRole('dialog');
  await button(dialog, 'Редактировать').click();
  await expect(dialog.getByLabel('Название вакансии')).toHaveValue(title);

  await signOut(page);
  await expect(button(neighbor, 'Войти')).toBeVisible();
  await expect(grid(neighbor)).toHaveCount(0);
  await expect(dialog).toHaveCount(0);
});

test('синхронизирует смену аккаунта и отклоняет сохранение из старой вкладки', async ({ page, context }) => {
  await page.goto('./');
  const firstOriginal = JSON.stringify([oldRecord]);
  await writeStorage(page, { [firstKey]: firstOriginal, [secondKey]: '[]' });
  await signIn(page, 1);

  const neighbor = await context.newPage();
  await neighbor.goto(page.url());
  await button(grid(neighbor), oldRecord.vacancy).click();
  const draft = neighbor.getByRole('dialog');
  await button(draft, 'Редактировать').click();
  await draft.getByLabel('Название вакансии').fill('Черновик предыдущего аккаунта');

  // The initiating tab receives no storage event, so its open draft still uses the old handler.
  await writeStorage(neighbor, { [sessionKey]: 'demo-2' });
  await expect(grid(page).getByText('Откликов пока нет', { exact: true })).toBeVisible();
  await button(draft, 'Сохранить').click();
  expect(await readStorage(page, firstKey)).toBe(firstOriginal);
  expect(await readStorage(page, secondKey)).toBe('[]');

  await signOut(page);
  await expect(button(neighbor, 'Войти')).toBeVisible();
  await signIn(page, 2);
  await expect(draft).toHaveCount(0);
  await expect(grid(neighbor).getByText('Откликов пока нет', { exact: true })).toBeVisible();
  await expect(button(grid(neighbor), oldRecord.vacancy)).toHaveCount(0);

  const secondVacancy = 'Дежурный вымышленной станции «Маяк»';
  await addApplication(neighbor, secondVacancy);
  await signOut(page);
  await signIn(page, 1);
  await expect(stageButton(neighbor, oldRecord.vacancy)).toBeVisible();
  await expect(stageButton(neighbor, secondVacancy)).toHaveCount(0);
  expect(await readStorage(page, firstKey)).toBe(firstOriginal);
});
