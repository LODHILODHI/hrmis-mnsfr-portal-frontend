import React from "react";

const Card = ({
  title,
  subtitle,
  children,
  footer,
  className = "",
  variant = "default",
  padding = "default",
  ...props
}) => {
  const variants = {
    default: "bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200",
    elevated: "bg-white border border-gray-200 shadow-lg hover:shadow-xl transition-shadow duration-200",
    gradient: "bg-gradient-to-br from-white to-gray-50 border border-gray-200 shadow-md hover:shadow-lg transition-shadow duration-200",
    primary: "bg-gradient-to-br from-primary-50 to-primary-100 border border-primary-200 shadow-md hover:shadow-lg transition-shadow duration-200",
    secondary: "bg-gradient-to-br from-secondary-50 to-secondary-100 border border-secondary-200 shadow-md hover:shadow-lg transition-shadow duration-200",
  };

  const paddingVariants = {
    none: "",
    sm: "p-4",
    default: "p-6",
    lg: "p-8",
    xl: "p-10",
  };

  const headerPadding = padding === "none" ? "px-4 py-5 sm:px-6" : "px-6 py-5";
  const contentPadding = padding === "none" ? "" : paddingVariants[padding];
  const footerPadding = padding === "none" ? "px-4 py-4 sm:px-6" : "px-6 py-4";

  return (
    <div
      className={`overflow-hidden rounded-xl ${variants[variant]} ${className}`}
      {...props}
    >
      {(title || subtitle) && (
        <div className={headerPadding}>
          {title && (
            <h3 className="text-xl leading-6 font-semibold text-gray-900 mb-2">
              {title}
            </h3>
          )}
          {subtitle && (
            <p className="text-sm text-gray-600 leading-relaxed">{subtitle}</p>
          )}
        </div>
      )}
      {(title || subtitle) && children && (
        <div className="border-t border-gray-100">
          <div className={contentPadding}>{children}</div>
        </div>
      )}
      {!title && !subtitle && children && (
        <div className={contentPadding}>{children}</div>
      )}
      {footer && (
        <div className={`bg-gradient-to-r from-gray-50 to-gray-100 border-t border-gray-100 ${footerPadding}`}>
          <div className="text-sm text-gray-700">{footer}</div>
        </div>
      )}
    </div>
  );
};

export default Card;
