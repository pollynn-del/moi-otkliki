export const stageGroups = [
  {
    id: 'preparation',
    label: 'Подготовка и отклик',
    stages: ['Вакансия сохранена', 'Готовлю отклик', 'Отклик отправлен', 'Отклик просмотрен'],
  },
  {
    id: 'selection',
    label: 'Общение и отбор',
    stages: [
      'Скрининг с рекрутером',
      'Тестовое задание',
      'Тестовое отправлено',
      'Техническое интервью',
      'Интервью с командой или руководителем',
      'Финальное интервью',
      'Проверка рекомендаций',
    ],
  },
  {
    id: 'decision',
    label: 'Решение',
    stages: ['Ожидаю решения', 'Оффер получен', 'Обсуждаю условия', 'Оффер принят'],
  },
  {
    id: 'closed',
    label: 'Закрытые отклики',
    stages: ['Отказ работодателя', 'Отказалась сама', 'Нет ответа', 'Вакансия закрыта'],
  },
];

export const stageGroupByName = new Map(
  stageGroups.flatMap(({ id, stages }) => stages.map((stage) => [stage, id])),
);

export const demoApplications = [
  {
    id: 'analyst',
    company: 'Компания А',
    vacancy: 'Аналитик данных',
    appliedOn: '2026-11-11',
    stage: 'Техническое интервью',
    resume: 'CV · аналитик v2',
    nextStep: 'Подготовиться к интервью',
    dueOn: '2026-11-16',
  },
  {
    id: 'product-analyst',
    company: 'Компания Б',
    vacancy: 'Продуктовый аналитик',
    appliedOn: '2026-11-12',
    stage: 'Отклик отправлен',
    resume: 'CV · продуктовая аналитика',
    nextStep: 'Проверить статус отклика',
    dueOn: '2026-11-19',
  },
  {
    id: 'closed',
    company: 'Компания В',
    vacancy: 'Аналитик отчётности',
    appliedOn: '2026-11-10',
    stage: 'Вакансия закрыта',
    resume: 'CV · аналитик v2',
    dueOn: '2026-11-10',
  },
  {
    id: 'no-deadline',
    company: 'Компания Г',
    vacancy: 'BI-аналитик',
    appliedOn: '2026-11-11',
    stage: 'Техническое интервью',
    resume: 'CV · BI',
    nextStep: 'Уточнить дату интервью',
  },
  {
    id: 'overdue',
    company: 'Компания Д',
    vacancy: 'Системный аналитик',
    appliedOn: '2026-11-04',
    stage: 'Техническое интервью',
    resume: 'CV · системный аналитик',
    dueOn: '2026-11-09',
  },
];
