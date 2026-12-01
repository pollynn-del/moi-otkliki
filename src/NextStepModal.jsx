import { Button, Modal } from '@heroui/react';

export default function NextStepModal({ application, onClose, onSave }) {
  function save(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    onSave({ dueOn: values.get('dueOn'), nextStep: values.get('nextStep').trim() });
    onClose();
  }

  return (
    <Modal.Backdrop isOpen onOpenChange={(open) => !open && onClose()}>
      <Modal.Container size="sm">
        <Modal.Dialog className="application-dialog">
          <Modal.Header>
            <Modal.Heading>Дедлайн и следующий шаг</Modal.Heading>
          </Modal.Header>
          <form onSubmit={save}>
            <Modal.Body className="quick-edit-fields">
              <label className="application-field">
                <span>Дедлайн</span>
                <input name="dueOn" type="date" defaultValue={application.dueOn ?? ''} />
              </label>
              <label className="application-field">
                <span>Следующий шаг</span>
                <input name="nextStep" defaultValue={application.nextStep ?? ''} />
              </label>
            </Modal.Body>
            <Modal.Footer>
              <Button type="button" variant="secondary" className="dialog-secondary" onPress={onClose}>Отмена</Button>
              <Button type="submit" className="dialog-primary">Сохранить</Button>
            </Modal.Footer>
          </form>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
