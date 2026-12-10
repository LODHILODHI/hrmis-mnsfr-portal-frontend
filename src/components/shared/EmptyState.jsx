import React from "react";
import { Link } from "react-router-dom";
import { PlusIcon } from "@heroicons/react/24/outline";

const EmptyState = ({
  title = "No items found",
  description,
  showCreateButton = true,
  createButtonText = "Create New",
  createButtonLink,
  hasFilters = false,
}) => {
  return (
    <div className="text-center py-12">
      <p className="text-gray-500 text-lg">{title}</p>
      <p className="text-gray-400 mt-2">
        {hasFilters
          ? "Try adjusting your search or filters"
          : description || "Get started by creating a new item"}
      </p>
      {showCreateButton && !hasFilters && createButtonLink && (
        <Link
          to={createButtonLink}
          className="mt-4 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          {createButtonText}
        </Link>
      )}
    </div>
  );
};

export default EmptyState;
