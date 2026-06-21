import PropTypes from 'prop-types';
import Modal from './Modal';
import Button from './Button';

export default function ConfirmDialog({
  open,
  onOpenChange,
  title = 'Confirm',
  message,
  onConfirm,
  confirmLabel = 'Confirm',
  variant = 'primary',
}) {
  return (
    <Modal open={open} onOpenChange={onOpenChange} title={title}>
      <p className="text-foreground-muted text-sm mb-6">{message}</p>
      <div className="flex items-center justify-end gap-3">
        <Button variant="ghost" size="md" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button
          variant={variant}
          size="md"
          onClick={() => {
            onConfirm();
            onOpenChange(false);
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}

ConfirmDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onOpenChange: PropTypes.func.isRequired,
  title: PropTypes.string,
  message: PropTypes.string.isRequired,
  onConfirm: PropTypes.func.isRequired,
  confirmLabel: PropTypes.string,
  variant: PropTypes.oneOf(['primary', 'secondary', 'ghost']),
};
