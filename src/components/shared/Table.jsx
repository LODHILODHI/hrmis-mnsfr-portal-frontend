import React from "react";

const Table = ({
  columns = [],
  data = [],
  isLoading,
  onRowClick,
  className = "",
  striped = true,
  hoverable = true,
  compact = false,
  pagination,
  onPageChange,
  actions = [],
}) => {
  const renderCellValue = (value, type) => {
    if (value === null || value === undefined) {
      return "-";
    }

    switch (type) {
      case "boolean":
        return value ? (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            Yes
          </span>
        ) : (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            No
          </span>
        );
      case "currency":
        return typeof value === "number" || !isNaN(value) 
          ? `$${parseFloat(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
          : value;
      case "date":
        return value ? new Date(value).toLocaleDateString() : "-";
      case "datetime":
        return value ? new Date(value).toLocaleString() : "-";
      default:
        return value;
    }
  };
  if (isLoading) {
    return (
      <div className="animate-pulse">
        <div className="h-12 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg mb-4" />
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="h-16 bg-gradient-to-r from-gray-100 to-gray-200 rounded-lg mb-2"
          />
        ))}
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-16 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg border-2 border-dashed border-gray-300">
        <div className="mx-auto w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mb-4">
          <svg
            className="w-12 h-12 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No data available
        </h3>
        <p className="text-gray-500">
          There are no items to display at the moment.
        </p>
      </div>
    );
  }

  const tableClasses = `min-w-full divide-y divide-gray-200 ${className}`;
  const headerClasses = `bg-gradient-to-r from-gray-50 to-gray-100 ${
    compact ? "py-2" : "py-4"
  }`;
  const cellClasses = `${
    compact ? "px-4 py-2" : "px-6 py-4"
  } whitespace-nowrap text-sm`;
  const rowClasses = (index) => {
    const baseClasses = onRowClick
      ? "cursor-pointer transition-all duration-200"
      : "";
    const hoverClasses =
      hoverable && onRowClick
        ? "hover:bg-gradient-to-r hover:from-primary-50 hover:to-primary-100 hover:shadow-sm"
        : "";
    const stripeClasses =
      striped && index % 2 === 1 ? "bg-gray-50" : "bg-white";
    return `${baseClasses} ${hoverClasses} ${stripeClasses}`;
  };

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-lg border border-gray-200 shadow-sm">
        <div className="overflow-x-auto">
          <table className={tableClasses}>
            <thead className={headerClasses}>
              <tr>
                {columns.map((column) => (
                  <th
                    key={column.key}
                    scope="col"
                    className={`${cellClasses} text-left text-xs font-semibold text-gray-700 uppercase tracking-wider`}
                  >
                    {column.label}
                  </th>
                ))}
                {actions.length > 0 && (
                  <th
                    scope="col"
                    className={`${cellClasses} text-left text-xs font-semibold text-gray-700 uppercase tracking-wider`}
                  >
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {data.map((row, rowIndex) => (
                <tr key={rowIndex} className={rowClasses(rowIndex)}>
                  {columns.map((column) => (
                    <td
                      key={`${rowIndex}-${column.key}`}
                      className={`${cellClasses} text-gray-900 ${
                        onRowClick ? "cursor-pointer" : ""
                      }`}
                      onClick={() => onRowClick && onRowClick(row)}
                    >
                      {column.render ? column.render(row) : renderCellValue(row[column.key], column.type)}
                    </td>
                  ))}
                  {actions.length > 0 && (
                    <td className={`${cellClasses} text-gray-900`}>
                      <div className="flex space-x-2">
                        {actions.map((action, actionIndex) => {
                          const Icon = action.icon;
                          return (
                            <button
                              key={actionIndex}
                              onClick={(e) => {
                                e.stopPropagation();
                                action.onClick(row);
                              }}
                              className={`p-1 rounded hover:bg-gray-100 transition-colors ${
                                action.className || ""
                              }`}
                              title={action.label}
                            >
                              <Icon className="h-4 w-4" />
                            </button>
                          );
                        })}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {pagination && onPageChange && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-700">
            {pagination.total > 0 ? (
              <>
                Showing {(pagination.currentPage - 1) * (pagination.limit || 10) + 1} to{" "}
                {Math.min(
                  pagination.currentPage * (pagination.limit || 10),
                  pagination.total
                )}{" "}
                of {pagination.total} results
              </>
            ) : (
              "No results found"
            )}
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => onPageChange(pagination.currentPage - 1)}
              disabled={pagination.currentPage <= 1}
              className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="px-3 py-1 text-sm text-gray-700">
              Page {pagination.currentPage} of {pagination.totalPages || 1}
            </span>
            <button
              onClick={() => onPageChange(pagination.currentPage + 1)}
              disabled={pagination.currentPage >= (pagination.totalPages || 1)}
              className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Table;
