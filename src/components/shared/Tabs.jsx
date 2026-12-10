import React, { useState } from "react";

const Tabs = ({
  items,
  tabs,
  activeTab: externalActiveTab,
  onTabChange,
  defaultActiveKey,
  className = "",
}) => {
  // Support both 'items' and 'tabs' props for backward compatibility
  const tabItems = items || tabs || [];

  // If no tabs are provided, don't render anything
  if (!tabItems || tabItems.length === 0) {
    return null;
  }

  // Use defaultActiveKey, externalActiveTab, or first tab as default
  const [activeTabKey, setActiveTabKey] = useState(
    externalActiveTab || defaultActiveKey || tabItems[0]?.key || ""
  );

  const handleTabChange = (tabKey) => {
    setActiveTabKey(tabKey);
    if (onTabChange) {
      onTabChange(tabKey);
    }
  };

  // Find the active tab content
  const activeTab = tabItems.find((tab) => tab.key === activeTabKey);

  return (
    <div className={className}>
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          {tabItems.map((tab) => {
            // Skip tabs that don't have required properties
            if (!tab || !tab.key || !tab.label) {
              return null;
            }

            const isActive = activeTabKey === tab.key;

            return (
              <button
                key={tab.key}
                onClick={() => handleTabChange(tab.key)}
                className={`
                  whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm flex items-center
                  ${
                    isActive
                      ? "border-primary-500 text-primary-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }
                `}
              >
                {tab.icon && <span className="mr-2">{tab.icon}</span>}
                {tab.label}
                {tab.count !== undefined && (
                  <span
                    className={`
                      ml-2 py-0.5 px-2.5 rounded-full text-xs font-medium
                      ${
                        isActive
                          ? "bg-primary-100 text-primary-600"
                          : "bg-gray-100 text-gray-900"
                      }
                    `}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="mt-6 border border-gray-200 rounded-lg p-4 bg-white">
        {activeTab && activeTab.content ? (
          <div>{activeTab.content}</div>
        ) : (
          <div className="text-gray-500 text-center py-8">
            <p>No content available for this tab.</p>
            <p className="text-sm mt-2">Active Tab: {activeTabKey}</p>
            <p className="text-sm">Active Tab Found: {!!activeTab}</p>
            <p className="text-sm">Has Content: {!!activeTab?.content}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Tabs;
