import Button from './ui/Button';
import Sheet from './ui/Sheet';

/** Confirmation for destructive actions. The confirm button shows progress; Cancel stays available. */
export default function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel, busy = false, children }) {
  return (
    <Sheet
      open={open}
      onClose={() => !busy && onClose()}
      title={title}
      footer={
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={busy}>
            {confirmLabel}
          </Button>
        </div>
      }
    >
      <p className="text-ink-2">{message}</p>
      {children}
    </Sheet>
  );
}
