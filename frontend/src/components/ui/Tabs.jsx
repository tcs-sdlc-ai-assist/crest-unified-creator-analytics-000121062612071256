import { useState } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';

export default function Tabs({ tabs = [], defaultTab }) {
  const [activeTab, setActiveTab] = useState(defaultTab || (tabs[0] && tabs[0].id));

  const activePanel = tabs.find((t) => t.id === activeTab);

  return (
    <div>
      <div role="tablist" className="flex gap-1 border-b border-border pb-px mb-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            id={`tab-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            className={clsx(
              'px-4 py-2 text-sm font-medium rounded-full transition-all duration-200 ease-out motion-reduce:transition-none outline-none',
              'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              activeTab === tab.id
                ? 'bg-primary-600/15 text-primary-400'
                : 'text-foreground-muted hover:text-foreground hover:bg-surface-raised'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activePanel && (
        <div
          role="tabpanel"
          id={`panel-${activePanel.id}`}
          aria-labelledby={`tab-${activePanel.id}`}
        >
          {activePanel.content}
        </div>
      )}
    </div>
  );
}

Tabs.propTypes = {
  tabs: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      content: PropTypes.node.isRequired,
    })
  ).isRequired,
  defaultTab: PropTypes.string,
};
