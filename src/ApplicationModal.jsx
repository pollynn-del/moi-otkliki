import { useState } from 'react';
import { Button, Chip, Modal } from '@heroui/react';
import StageSelect from './StageSelect.jsx';
import { stageGroupByName } from './demoApplications.js';

const defaultStage = 'Отклик отправлен';
const fields = [
  { name: 'company', label: 'Компания', required: true },
  { name: 'vacancy', label: 'Название вакансии', required: true },
  { name: 'vacancyUrl', label: 'Ссылка на вакансию', type: 'url' },
  { name: 'appliedOn', label: 'Дата отклика', type: 'date' },
  { name: 'resume', label: 'Версия резюме' },
  { name: 'resumeUrl', label: 'Ссылка на резюме', type: 'url' },
  { name: 'nextStep', label: 'Следующий шаг' },
  { name: 'dueOn', label: 'Дедлайн', type: 'date' },
];

const fieldNames = [...fields.map(({ name }) => name), 'coverLetter', 'stage'];

function ApplicationForm({ application, onSave, onCancel }) {
  const initialValues = Object.fromEntries(fieldNames.map((name) => [
    name, application?.[name] ?? (name === 'stage' ? defaultStage : ''),
  ]));
  const [draft, setDraft] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const values = Object.fromEntries(fieldNames.map((name) => [name, draft[name].trim()]));
  const errors = {};

  for (const { name, required, type } of fields) {
    if (required && !values[name]) errors[name] = 'Заполните это поле';
    if (type === 'url' && values[name] && !externalUrl(values[name])) {
      errors[name] = 'Укажите полный адрес с http:// или https://';
    }
  }

  const canSave = Object.keys(errors).length === 0
    && fieldNames.some((name) => values[name] !== initialValues[name].trim());

  function change(name, value) {
    setDraft((current) => ({ ...current, [name]: value }));
  }

  function save(event) {
    event.preventDefault();
    if (canSave) onSave(values);
  }

  return (
    <form className="application-form" onSubmit={save} noValidate>
      <Modal.Body>
        <div className="application-fields">
          {fields.map(({ name, label, required, type = 'text' }) => {
            const error = touched[name] && errors[name];
            const isUrl = type === 'url';
            const Field = isUrl ? 'textarea' : 'input';

            return (
              <label key={name} className="application-field">
                <span>{label}{required && ' *'}</span>
                <Field
                  name={name}
                  value={draft[name]}
                  onChange={(event) => change(name, isUrl ? event.target.value.replace(/[\r\n]/g, '') : event.target.value)}
                  onBlur={() => setTouched((current) => ({ ...current, [name]: true }))}
                  {...(isUrl ? { rows: 1, inputMode: 'url', className: 'application-url' } : { type })}
                  required={required}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? `error-${name}` : undefined}
                />
                {error && <span className="field-error" id={`error-${name}`} data-visible="true">{error}</span>}
              </label>
            );
          })}
          <StageSelect className="application-stage" value={draft.stage} onChange={(value) => change('stage', value ?? defaultStage)} />
          <label className="application-field application-letter">
            <span>Сопроводительное письмо</span>
            <textarea name="coverLetter" rows={3} value={draft.coverLetter} onChange={(event) => change('coverLetter', event.target.value)} />
          </label>
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button type="button" variant="secondary" className="dialog-secondary" onPress={onCancel}>Отмена</Button>
        <Button type="submit" className="dialog-primary" isDisabled={!canSave}>Сохранить</Button>
      </Modal.Footer>
    </form>
  );
}

function externalUrl(value) {
  const url = URL.canParse(value) ? new URL(value) : null;
  return url && ['https:', 'http:'].includes(url.protocol) ? url.href : undefined;
}

const deadlineFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

function ApplicationDetails({ application, onEdit, onClose, onDelete }) {
  const vacancyUrl = externalUrl(application.vacancyUrl);
  const resumeUrl = externalUrl(application.resumeUrl);
  const deadline = application.dueOn ? deadlineFormatter.format(new Date(application.dueOn)) : '—';

  return (
    <>
      <Modal.Body className="application-details">
        <dl className="application-plan">
          <div>
            <dt>Следующий шаг</dt>
            <dd>{application.nextStep || '—'}</dd>
          </div>
          <div>
            <dt>Дедлайн</dt>
            <dd>{deadline}</dd>
          </div>
        </dl>
        <section className="application-detail">
          <h3>Ссылки</h3>
          <div className="application-links">
            {vacancyUrl && <a href={vacancyUrl} target="_blank" rel="noopener noreferrer">Ссылка на вакансию</a>}
            {resumeUrl && <a href={resumeUrl} target="_blank" rel="noopener noreferrer">Ссылка на резюме</a>}
            {!vacancyUrl && !resumeUrl && <p>Ссылок нет</p>}
          </div>
        </section>
        <section className="application-detail">
          <h3>Резюме</h3>
          <p>{application.resume || '—'}</p>
        </section>
        <section className="application-detail">
          <h3>Сопроводительное письмо</h3>
          <p className="application-letter-text">{application.coverLetter || 'Без письма'}</p>
        </section>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" className="dialog-delete" onPress={onDelete}>Удалить отклик</Button>
        <Button variant="secondary" className="dialog-secondary" onPress={onClose}>Закрыть</Button>
        <Button className="dialog-primary" onPress={onEdit}>Редактировать</Button>
      </Modal.Footer>
    </>
  );
}

export default function ApplicationModal({ application, onSave, onDelete }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const viewing = application && !isEditing && !confirmingDelete;

  function changeOpen(open) {
    setIsOpen(open);
    if (open) {
      setIsEditing(false);
      setConfirmingDelete(false);
    }
  }

  function save(values) {
    onSave(values);
    if (application) setIsEditing(false);
    else changeOpen(false);
  }

  function confirmDelete() {
    changeOpen(false);
    onDelete();
  }

  return (
    <Modal isOpen={isOpen} onOpenChange={changeOpen}>
      {application
        ? <Button className="table-action vacancy-action">{application.vacancy}</Button>
        : <Button className="add-button">Добавить отклик</Button>}
      <Modal.Backdrop>
        <Modal.Container size="lg" scroll="inside" placement="center">
          <Modal.Dialog className="application-dialog">
            <Modal.Header className="application-dialog-header">
              <Modal.Heading>{confirmingDelete ? 'Удалить отклик?' : viewing ? application.vacancy : application ? 'Редактировать отклик' : 'Добавить отклик'}</Modal.Heading>
              {viewing && (
                <div className="application-identity">
                  <p>Компания · {application.company}</p>
                  <Chip className={`stage-chip stage-chip--${stageGroupByName.get(application.stage)}`}>{application.stage}</Chip>
                </div>
              )}
            </Modal.Header>
            {isOpen && confirmingDelete && (
              <>
                <Modal.Body className="delete-confirmation">Будет удалён отклик на вакансию «{application.vacancy}».</Modal.Body>
                <Modal.Footer>
                  <Button autoFocus variant="secondary" className="dialog-secondary" onPress={() => setConfirmingDelete(false)}>Отмена</Button>
                  <Button variant="danger" onPress={confirmDelete}>Удалить</Button>
                </Modal.Footer>
              </>
            )}
            {isOpen && viewing && (
              <ApplicationDetails
                application={application}
                onEdit={() => setIsEditing(true)}
                onClose={() => changeOpen(false)}
                onDelete={() => setConfirmingDelete(true)}
              />
            )}
            {isOpen && !confirmingDelete && !viewing && (
              <ApplicationForm application={application} onSave={save} onCancel={() => application ? setIsEditing(false) : changeOpen(false)} />
            )}
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
