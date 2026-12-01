import { demoApplications } from './demoApplications.js';

export const demoSessionKey = 'moi-otkliki.demo-session';
export const demoAccounts = [
  { id: 'demo-1', email: 'demo@example.com', password: 'Demo123!' },
  { id: 'demo-2', email: 'demo2@example.com', password: 'Demo234!' },
];

const legacyApplicationsKey = 'moi-otkliki.applications';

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

  const records = JSON.parse(serialized);
  if (!Array.isArray(records) || records.some((record) => !record || typeof record.id !== 'string')) {
    throw new Error('Invalid saved applications');
  }

  if (legacy !== null) localStorage.setItem(key, legacy);
  return records;
}
