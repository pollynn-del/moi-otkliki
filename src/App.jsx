import { useEffect, useRef, useState } from 'react';
import { Button, Modal, Table } from '@heroui/react';
import { stageGroupByName } from './demoApplications.js';
import { applicationsKey, demoAccounts, demoSessionKey, InvalidApplicationsError, loadAccountApplications } from './demoAccounts.js';

import ApplicationModal from './ApplicationModal.jsx';
import NextStepModal from './NextStepModal.jsx';
import StageSelect from './StageSelect.jsx';
import DemoLogin from './DemoLogin.jsx';

const allStages = 'all';
const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
});

function displayDate(date) {
  return date ? dateFormatter.format(new Date(date)) : '—';
}

function localDateKey(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

function isOverdue(application, today) {
  return Boolean(application.dueOn)
    && application.dueOn < today
    && stageGroupByName.get(application.stage) !== 'closed';
}

function sortGroup(application) {
  if (stageGroupByName.get(application.stage) === 'closed') return 2;
  return application.dueOn ? 0 : 1;
}

function compareApplications(first, second) {
  const group = sortGroup(first);
  return group - sortGroup(second)
    || (group === 0 ? first.dueOn.localeCompare(second.dueOn) : 0)
    || Number(!first.appliedOn) - Number(!second.appliedOn)
    || (second.appliedOn ?? '').localeCompare(first.appliedOn ?? '');
}

const loadError = 'Не удалось загрузить отклики. Проверьте доступ к хранилищу браузера и попробуйте ещё раз.';

function accountForSession(value) {
  return value === 'active' ? demoAccounts[0] : demoAccounts.find(({ id }) => id === value);
}

function restoreSession() {
  try {
    const saved = localStorage.getItem(demoSessionKey);
    const account = accountForSession(saved);
    if (!account) return { account: null };

    const records = loadAccountApplications(account);
    if (saved === 'active') localStorage.setItem(demoSessionKey, account.id);
    return { account, records };
  } catch (error) {
    return { error: error instanceof InvalidApplicationsError ? error.message : loadError };
  }
}

export default function App() {
  const [session, setSession] = useState(null);
  const [logoutError, setLogoutError] = useState(false);

  useEffect(() => {
    function syncSession(event) {
      if (event.storageArea !== localStorage || (event.key !== demoSessionKey && event.key !== null)) return;
      setLogoutError(false);
      setSession(restoreSession());
    }

    window.addEventListener('storage', syncSession);
    setSession(restoreSession());
    return () => window.removeEventListener('storage', syncSession);
  }, []);

  function signIn(account) {
    let records;
    try {
      if (accountForSession(localStorage.getItem(demoSessionKey))) return '';
      records = loadAccountApplications(account);
    } catch (error) {
      return error instanceof InvalidApplicationsError ? error.message : loadError;
    }
    try {
      localStorage.setItem(demoSessionKey, account.id);
      setSession({ account, records });
      return '';
    } catch {
      return 'Не удалось сохранить демосессию в браузере. Попробуйте ещё раз.';
    }
  }

  function signOut(account) {
    try {
      if (localStorage.getItem(demoSessionKey) !== account.id) return;
      localStorage.removeItem(demoSessionKey);
      setLogoutError(false);
      setSession({ account: null });
    } catch {
      setLogoutError(true);
    }
  }

  if (!session || session.error) {
    return (
      <main className="page login-page">
        <section className="login-card">
          {session?.error ? (
            <div className="login-form">
              <p role="alert">{session.error}</p>
              <Button className="login-button" onPress={() => setSession(restoreSession())}>Повторить</Button>
            </div>
          ) : <p role="status">Загружаем отклики…</p>}
        </section>
      </main>
    );
  }

  return session.account
    ? <Applications key={session.account.id} account={session.account} initialRecords={session.records}
        onSignOut={() => signOut(session.account)} logoutError={logoutError} />
    : <DemoLogin onSignIn={signIn} />;
}

function Applications({ account, initialRecords, onSignOut, logoutError }) {
  const [stage, setStage] = useState(allStages);
  const [records, setRecords] = useState(initialRecords);
  const savedRecords = useRef(initialRecords);
  const [storageError, setStorageError] = useState(false);
  const [quickEdit, setQuickEdit] = useState(null);
  const [confirmingSignOut, setConfirmingSignOut] = useState(false);
  function saveRecords(changeRecords) {
    const nextRecords = changeRecords(savedRecords.current);
    try {
      if (localStorage.getItem(demoSessionKey) !== account.id) return false;
      localStorage.setItem(applicationsKey(account), JSON.stringify(nextRecords));
    } catch {
      setStorageError(true);
      return false;
    }
    savedRecords.current = nextRecords;
    setRecords(nextRecords);
    setStorageError(false);
    return true;
  }

  const sortedApplications = records.toSorted(compareApplications);
  const today = localDateKey(new Date());
  const applications = stage === allStages
    ? sortedApplications
    : sortedApplications.filter((application) => application.stage === stage);

  function addApplication(application) {
    const record = { ...application, id: crypto.randomUUID() };
    if (!saveRecords((current) => [...current, record])) return;
    if (stage !== allStages && stage !== record.stage) setStage(allStages);
  }

  function updateApplication(id, changes) {
    if (!saveRecords((current) => current.map((record) => record.id === id ? { ...record, ...changes } : record))) return;
    if (changes.stage) {
      setStage((current) => current === changes.stage ? current : allStages);
    }
  }

  function deleteApplication(id) {
    saveRecords((current) => current.filter((record) => record.id !== id));
  }

  return (
    <main className="page">
      <header className="page-header">
        <h1>Мои отклики</h1>
        <div className="demo-account">
          <span>Демоаккаунт · {account.email}</span>
          <Modal isOpen={confirmingSignOut} onOpenChange={setConfirmingSignOut}>
            <Button className="logout-button" variant="secondary">Выйти</Button>
            <Modal.Backdrop>
              <Modal.Container size="sm" placement="center">
                <Modal.Dialog className="application-dialog" aria-describedby="sign-out-description">
                  <Modal.Header>
                    <Modal.Heading>Выйти из аккаунта?</Modal.Heading>
                  </Modal.Header>
                  <Modal.Body id="sign-out-description">Ваши отклики сохранятся в этом браузере</Modal.Body>
                  <Modal.Footer>
                    <Button autoFocus variant="secondary" className="dialog-secondary" onPress={() => setConfirmingSignOut(false)}>Остаться</Button>
                    <Button className="dialog-primary" onPress={() => {
                      setConfirmingSignOut(false);
                      onSignOut();
                    }}>Выйти</Button>
                  </Modal.Footer>
                </Modal.Dialog>
              </Modal.Container>
            </Modal.Backdrop>
          </Modal>
        </div>
      </header>
      {logoutError && <p role="alert">Не удалось завершить демосессию в браузере. Попробуйте ещё раз.</p>}

      <div className="applications-toolbar">
        <StageSelect className="stage-filter" value={stage} onChange={(value) => setStage(value ?? allStages)} includeAll />
        <ApplicationModal onSave={addApplication} />
      </div>

      {storageError && <p role="alert">Не удалось сохранить отклики в браузере.</p>}

      <Table variant="secondary" className="applications">
        <Table.ScrollContainer>
          <Table.Content aria-label="Отклики">
            <Table.Header>
              <Table.Column isRowHeader>Компания</Table.Column>
              <Table.Column>Вакансия</Table.Column>
              <Table.Column>Дата отклика</Table.Column>
              <Table.Column>Этап</Table.Column>
              <Table.Column>Дедлайн</Table.Column>
              <Table.Column>Следующий шаг</Table.Column>
              <Table.Column>Резюме</Table.Column>
              <Table.Column>Сопроводительное</Table.Column>
            </Table.Header>
            <Table.Body items={applications} renderEmptyState={() => stage !== allStages ? 'На этом этапе пока нет откликов' : 'Откликов пока нет'}>
              {(application) => (
                <Table.Row id={application.id} className={isOverdue(application, today) ? 'overdue-row' : undefined}>
                  <Table.Cell className="company">{application.company}</Table.Cell>
                  <Table.Cell focusMode="child" className="action-cell">
                    <ApplicationModal
                      application={application}
                      onSave={(changes) => updateApplication(application.id, changes)}
                      onDelete={() => deleteApplication(application.id)}
                    />
                  </Table.Cell>
                  <Table.Cell>{displayDate(application.appliedOn)}</Table.Cell>
                  <Table.Cell focusMode="child">
                    <StageSelect
                      className="inline-stage"
                      accessibleLabel={`Этап отклика «${application.vacancy}»`}
                      value={application.stage}
                      inline
                      onChange={(value) => value && updateApplication(application.id, { stage: value })}
                    />
                  </Table.Cell>
                  <Table.Cell focusMode="child" className="action-cell">
                    <Button
                      className="table-action cell-action"
                      aria-label={`Изменить дедлайн отклика «${application.vacancy}». ${displayDate(application.dueOn)}`}
                      onPress={() => setQuickEdit(application)}
                    >
                      {displayDate(application.dueOn)}
                      {isOverdue(application, today) && <span className="overdue-label">Просрочено</span>}
                    </Button>
                  </Table.Cell>
                  <Table.Cell focusMode="child" className="action-cell">
                    <Button
                      className="table-action cell-action"
                      aria-label={`Изменить следующий шаг отклика «${application.vacancy}». ${application.nextStep || '—'}`}
                      onPress={() => setQuickEdit(application)}
                    >
                      {application.nextStep || '—'}
                    </Button>
                  </Table.Cell>
                  <Table.Cell>{application.resume || '—'}</Table.Cell>
                  <Table.Cell className="secondary-text">{application.coverLetter ? 'Письмо добавлено' : 'Без письма'}</Table.Cell>
                </Table.Row>
              )}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
        {stage !== allStages && applications.length === 0 && (
          <Table.Footer>
            <Button variant="secondary" onPress={() => setStage(allStages)}>Сбросить фильтр</Button>
          </Table.Footer>
        )}
      </Table>
      {quickEdit && (
        <NextStepModal
          application={quickEdit}
          onClose={() => setQuickEdit(null)}
          onSave={(changes) => updateApplication(quickEdit.id, changes)}
        />
      )}
    </main>
  );
}
