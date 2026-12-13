import { expect, test } from '@playwright/test';
import { addApplication, signIn } from './application-helpers.js';

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

function vacancyButton(page, name) {
  return page.getByRole('grid', { name: 'Отклики' }).getByRole('button', { name, exact: true });
}

async function signOut(page) {
  await page.getByRole('button', { name: 'Выйти', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Выйти', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Войти', exact: true })).toBeVisible();
}

test('проверяет обязательные поля и сохраняет отредактированный отклик после перезагрузки', async ({ page }) => {
  const vacancy = 'Специалист проекта «Лунный сад»';
  const editedVacancy = 'Координатор проекта «Лунный сад»';
  const originalLetter = 'Хочу подготовить каталог вымышленных лунных растений.';
  const editedLetter = 'Готова координировать выпуск каталога лунных растений.';
  await signIn(page);
  await page.getByRole('button', { name: 'Добавить отклик' }).click();

  const dialog = page.getByRole('dialog');
  const company = dialog.getByLabel('Компания');
  const title = dialog.getByLabel('Название вакансии');
  const letter = dialog.getByLabel('Сопроводительное письмо');
  const save = dialog.getByRole('button', { name: 'Сохранить', exact: true });

  await company.fill('Лаборатория «Лунный сад»');
  for (const invalid of ['', '   ']) {
    await title.fill(invalid);
    await company.focus();
    await expect(title).toHaveAttribute('aria-invalid', 'true');
    await expect(title).toHaveAccessibleDescription('Заполните это поле');
    await expect(save).toBeDisabled();
  }

  await title.fill(vacancy);
  for (const invalid of ['', '   ']) {
    await company.fill(invalid);
    await title.focus();
    await expect(company).toHaveAttribute('aria-invalid', 'true');
    await expect(company).toHaveAccessibleDescription('Заполните это поле');
    await expect(save).toBeDisabled();
  }

  await company.fill('Лаборатория «Лунный сад»');
  await letter.fill(originalLetter);
  await save.click();
  await expect(dialog).toBeHidden();

  await vacancyButton(page, vacancy).click();
  await expect(dialog.getByText(originalLetter, { exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: 'Редактировать', exact: true }).click();
  await expect(company).toHaveValue('Лаборатория «Лунный сад»');
  await expect(title).toHaveValue(vacancy);
  await expect(letter).toHaveValue(originalLetter);
  await title.fill(editedVacancy);
  await letter.fill(editedLetter);
  await save.click();
  await expect(dialog.getByText(editedLetter, { exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: 'Закрыть', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(vacancyButton(page, vacancy)).toHaveCount(0);
  await expect(vacancyButton(page, editedVacancy)).toHaveCount(1);

  await page.reload();
  await expect(vacancyButton(page, editedVacancy)).toBeVisible();
  await expect(vacancyButton(page, vacancy)).toHaveCount(0);
  await expect(vacancyButton(page, editedVacancy)).toHaveCount(1);
  await vacancyButton(page, editedVacancy).click();
  await expect(dialog.getByText(editedLetter, { exact: true })).toBeVisible();
});

test('отменяет удаление и сохраняет пустой список после подтверждения', async ({ page }) => {
  const vacancy = 'Смотритель маяка «Северный луч»';
  await signIn(page);
  await addApplication(page, vacancy);
  await vacancyButton(page, vacancy).click();

  const dialog = page.getByRole('dialog');
  const requestDeletion = dialog.getByRole('button', { name: 'Удалить отклик', exact: true });
  await requestDeletion.click();
  await expect(dialog.getByText(`Будет удалён отклик на вакансию «${vacancy}».`, { exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: 'Отмена', exact: true }).click();
  await expect(dialog.getByRole('heading', { name: vacancy, exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: 'Закрыть', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(vacancyButton(page, vacancy)).toBeVisible();

  await vacancyButton(page, vacancy).click();
  await requestDeletion.click();
  await dialog.getByRole('button', { name: 'Удалить', exact: true }).click();
  await expect(dialog).toBeHidden();
  const emptyList = page.getByText('Откликов пока нет', { exact: true });
  await expect(emptyList).toBeVisible();
  await expect(vacancyButton(page, vacancy)).toHaveCount(0);

  await page.reload();
  await expect(emptyList).toBeVisible();
  await signOut(page);
  await signIn(page);
  await expect(emptyList).toBeVisible();
  await expect(vacancyButton(page, vacancy)).toHaveCount(0);
});

test('разделяет отклики и сбрасывает фильтр при смене демоаккаунта', async ({ page }) => {
  const firstVacancy = 'Картограф острова «Тихая бухта»';
  const secondVacancy = 'Архивист станции «Полярная звезда»';
  const filter = page.getByRole('button', { name: 'Все этапы Этап', exact: true });

  await signIn(page, 1);
  await addApplication(page, firstVacancy);
  await filter.click();
  await page.getByRole('option', { name: 'Оффер принят', exact: true }).click();
  await expect(page.getByText('На этом этапе пока нет откликов', { exact: true })).toBeVisible();

  await signOut(page);
  await signIn(page, 2);
  await expect(filter).toBeVisible();
  await expect(page.getByText('Откликов пока нет', { exact: true })).toBeVisible();
  await addApplication(page, secondVacancy);
  await expect(vacancyButton(page, secondVacancy)).toBeVisible();
  await expect(vacancyButton(page, firstVacancy)).toHaveCount(0);

  await signOut(page);
  await signIn(page, 1);
  await expect(filter).toBeVisible();
  await expect(vacancyButton(page, firstVacancy)).toBeVisible();
  await expect(vacancyButton(page, secondVacancy)).toHaveCount(0);

  await signOut(page);
  await signIn(page, 2);
  await expect(vacancyButton(page, secondVacancy)).toBeVisible();
  await expect(vacancyButton(page, firstVacancy)).toHaveCount(0);
});
