import PropTypes from 'prop-types';
import * as RadixSwitch from '@radix-ui/react-switch';
import clsx from 'clsx';

export default function Switch({ checked, onCheckedChange, label, disabled = false, className }) {
  const id = label ? `switch-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined;

  return (
    <div className={clsx('flex items-center gap-2', className)}>
      <RadixSwitch.Root
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        className={clsx(
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent',
          'transition-colors duration-200 ease-out motion-reduce:transition-none',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          checked ? 'bg-primary-600' : 'bg-border'
        )}
      >
        <RadixSwitch.Thumb
          className={clsx(
            'pointer-events-none block h-5 w-5 rounded-full bg-white shadow-md',
            'transition-transform duration-200 ease-out motion-reduce:transition-none',
            checked ? 'translate-x-5' : 'translate-x-0'
          )}
        />
      </RadixSwitch.Root>
      {label && (
        <label htmlFor={id} className="text-sm text-foreground cursor-pointer select-none">
          {label}
        </label>
      )}
    </div>
  );
}

Switch.propTypes = {
  checked: PropTypes.bool.isRequired,
  onCheckedChange: PropTypes.func.isRequired,
  label: PropTypes.string,
  disabled: PropTypes.bool,
  className: PropTypes.string,
};
