import React from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";

const variants = {
  success: {
    container:
      "bg-gradient-to-r from-green-50 to-green-100 border border-green-200",
    icon: "text-green-600",
    title: "text-green-800",
    message: "text-green-700",
    close: "text-green-500 hover:bg-green-200",
  },
  error: {
    container: "bg-gradient-to-r from-red-50 to-red-100 border border-red-200",
    icon: "text-red-600",
    title: "text-red-800",
    message: "text-red-700",
    close: "text-red-500 hover:bg-red-200",
  },
  red: {
    container: "bg-gradient-to-r from-red-50 to-red-100 border border-red-200",
    icon: "text-red-600",
    title: "text-red-800",
    message: "text-red-700",
    close: "text-red-500 hover:bg-red-200",
  },
  warning: {
    container:
      "bg-gradient-to-r from-yellow-50 to-yellow-100 border border-yellow-200",
    icon: "text-yellow-600",
    title: "text-yellow-800",
    message: "text-yellow-700",
    close: "text-yellow-500 hover:bg-yellow-200",
  },
  info: {
    container:
      "bg-gradient-to-r from-primary-50 to-primary-100 border border-primary-200",
    icon: "text-primary-600",
    title: "text-primary-800",
    message: "text-primary-700",
    close: "text-primary-500 hover:bg-blue-200",
  },
};

const icons = {
  success: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
        clipRule="evenodd"
      />
    </svg>
  ),
  error: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
      <path
        fillRule="evenodd"
        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
        clipRule="evenodd"
      />
    </svg>
  ),
  red: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
      <path
        fillRule="evenodd"
        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
        clipRule="evenodd"
      />
    </svg>
  ),
  warning: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
      <path
        fillRule="evenodd"
        d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
        clipRule="evenodd"
      />
    </svg>
  ),
  info: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
      <path
        fillRule="evenodd"
        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
        clipRule="evenodd"
      />
    </svg>
  ),
};

const Alert = ({
  type = "info",
  color,
  title,
  message,
  onClose,
  className = "",
  showIcon = true,
  dismissible = false,
  children,
}) => {
  // Handle both type and color props for backward compatibility
  const alertType = color || type;
  const variant = variants[alertType];
  const icon = icons[alertType];

  // Use children as message if no message prop is provided
  const displayMessage = message || children;

  // Auto-enable dismissible if onClose is provided
  const shouldShowClose = dismissible || onClose;

  return (
    <div className={`rounded-lg p-4 ${variant.container} ${className}`}>
      <div className="flex">
        {showIcon && (
          <div className="flex-shrink-0">
            <div className={`${variant.icon}`}>{icon}</div>
          </div>
        )}
        <div className="ml-3 flex-1">
          {title && (
            <h3 className={`text-sm font-semibold ${variant.title}`}>
              {title}
            </h3>
          )}
          {displayMessage && (
            <div className={`mt-1 text-sm ${variant.message}`}>
              {displayMessage}
            </div>
          )}
        </div>
        {shouldShowClose && onClose && (
          <div className="ml-auto pl-3">
            <div className="-mx-1.5 -my-1.5">
              <button
                type="button"
                className={`inline-flex rounded-md p-1.5 focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 ${variant.close}`}
                onClick={onClose}
              >
                <span className="sr-only">Dismiss</span>
                <XMarkIcon className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Alert;
