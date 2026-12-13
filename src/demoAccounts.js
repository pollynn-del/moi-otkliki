import { demoApplications, stageGroupByName } from './demoApplications.js';

export const demoSessionKey = 'moi-otkliki.demo-session';
export const demoAccounts = [
  { id: 'demo-1', email: 'demo@example.com', password: 'Demo123!' },
  { id: 'demo-2', email: 'demo2@example.com', password: 'Demo234!' },
];

const legacyApplicationsKey = 'moi-otkliki.applications';
const optionalTextFields = ['vacancyUrl', 'resume', 'resumeUrl', 'coverLetter', 'nextStep'];

export class InvalidApplicationsError extends Error {
  constructor() {
    super('Сохранённые отклики повреждены или содержат поля неверного формата. Данные в браузере сохранены без изменений.');
  }
}

function isOptionalDate(value) {
  if (value === undefined || value === '') return true;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000-')) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isValidApplication(record) {
  return record
    && ['id', 'company', 'vacancy'].every((field) => typeof record[field] === 'string' && record[field].trim())
    && stageGroupByName.has(record.stage)
    && optionalTextFields.every((field) => record[field] === undefined || typeof record[field] === 'string')
    && isOptionalDate(record.appliedOn)
    && isOptionalDate(record.dueOn);
}

export function applicationsKey(account) {
  return `${legacyApplicationsKey}.${account.id}`;
}

export function loadAccountApplications(account) {
  const key = applicationsKey(account);
  const saved = localStorage.getItem(key);
  const isFirstAccount = account.id === demoAccounts[0].id;
  const legacy = saved === null && isFirstAccount
    ? localStorage.getItem(legacyApplicationsKey)
    : null;
  const serialized = saved ?? legacy;
  if (serialized === null) return isFirstAccount ? demoApplications : [];

  let records;
  try {
    records = JSON.parse(serialized);
  } catch {
    throw new InvalidApplicationsError();
  }
  if (!Array.isArray(records) || !records.every(isValidApplication)) {
    throw new InvalidApplicationsError();
  }

  if (legacy !== null) localStorage.setItem(key, legacy);
  return records;
}
