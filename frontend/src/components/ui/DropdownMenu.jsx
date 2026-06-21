import PropTypes from 'prop-types';
import * as RadixDropdown from '@radix-ui/react-dropdown-menu';
import clsx from 'clsx';

export default function DropdownMenu({ trigger, items = [], className }) {
  return (
    <RadixDropdown.Root>
      <RadixDropdown.Trigger asChild>{trigger}</RadixDropdown.Trigger>

      <RadixDropdown.Portal>
        <RadixDropdown.Content
          sideOffset={6}
          align="end"
          className={clsx(
            'z-50 min-w-[180px] bg-surface border border-border rounded-xl shadow-elevated p-1',
            'animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
            'motion-reduce:transition-none',
            className
          )}
        >
          {items.map((item, index) => (
            <RadixDropdown.Item
              key={index}
              onSelect={item.onClick}
              className="flex items-center gap-2 px-3 py-2 text-sm text-foreground rounded-lg cursor-pointer outline-none data-[highlighted]:bg-primary-600/15 data-[highlighted]:text-primary-400 transition-colors motion-reduce:transition-none"
            >
              {item.icon && (
                <span className="h-4 w-4 shrink-0" aria-hidden="true">
                  {item.icon}
                </span>
              )}
              {item.label}
            </RadixDropdown.Item>
          ))}
        </RadixDropdown.Content>
      </RadixDropdown.Portal>
    </RadixDropdown.Root>
  );
}

DropdownMenu.propTypes = {
  trigger: PropTypes.node.isRequired,
  items: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      onClick: PropTypes.func,
      icon: PropTypes.node,
    })
  ).isRequired,
  className: PropTypes.string,
};
