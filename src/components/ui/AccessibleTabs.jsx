import React, { useRef, useState } from "react";

/**
 * Onglets accessibles (WAI-ARIA tabs) : flèches gauche/droite, Début, Fin.
 * @param {{ tabs: { id: string, label: string, Panel: React.ComponentType }[], ariaLabel: string }} props
 */
export default function AccessibleTabs({ tabs, ariaLabel }) {
  const [activeId, setActiveId] = useState(tabs[0].id);
  const tabRefs = useRef({});

  const focusTab = (index) => {
    const tab = tabs[(index + tabs.length) % tabs.length];
    setActiveId(tab.id);
    tabRefs.current[tab.id]?.focus();
  };

  const handleKeyDown = (event, index) => {
    const moves = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 };
    if (!(event.key in moves)) return;
    event.preventDefault();
    focusTab(moves[event.key]);
  };

  const active = tabs.find((tab) => tab.id === activeId);
  return (
    <div>
      <div role="tablist" aria-label={ariaLabel} className="flex flex-wrap gap-2 mb-8">
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            ref={(node) => { tabRefs.current[tab.id] = node; }}
            role="tab"
            id={`tab-${tab.id}`}
            type="button"
            aria-selected={tab.id === activeId}
            aria-controls={`panel-${tab.id}`}
            tabIndex={tab.id === activeId ? 0 : -1}
            onClick={() => setActiveId(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`px-5 py-2.5 rounded-full text-sm font-body font-medium transition-colors ${tab.id === activeId ? "bg-synapse-deep text-white" : "bg-white text-synapse-slate hover:bg-synapse-deep/10"}`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${active.id}`} aria-labelledby={`tab-${active.id}`} tabIndex={0}>
        <active.Panel />
      </div>
    </div>
  );
}
