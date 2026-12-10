import React from "react";

const variants = {
  primary: "bg-gradient-to-r from-primary-100 to-primary-200 text-primary-800 border border-primary-300",
  secondary: "bg-gradient-to-r from-secondary-100 to-secondary-200 text-secondary-800 border border-secondary-300",
  success: "bg-gradient-to-r from-green-100 to-green-200 text-green-800 border border-green-300",
  danger: "bg-gradient-to-r from-red-100 to-red-200 text-red-800 border border-red-300",
  warning: "bg-gradient-to-r from-yellow-100 to-yellow-200 text-yellow-800 border border-yellow-300",
  info: "bg-gradient-to-r from-primary-100 to-primary-200 text-primary-800 border border-primary-300",
  purple: "bg-gradient-to-r from-purple-100 to-purple-200 text-purple-800 border border-purple-300",
  pink: "bg-gradient-to-r from-pink-100 to-pink-200 text-pink-800 border border-pink-300",
  indigo: "bg-gradient-to-r from-indigo-100 to-indigo-200 text-indigo-800 border border-indigo-300",
  gray: "bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 border border-gray-300",
};

const sizes = {
  xs: "px-1.5 py-0.5 text-xs font-medium",
  sm: "px-2 py-0.5 text-xs font-medium",
  md: "px-2.5 py-1 text-sm font-medium",
  lg: "px-3 py-1.5 text-sm font-semibold",
  xl: "px-4 py-2 text-base font-semibold",
};

const Badge = ({
  children,
  variant = "primary",
  size = "md",
  className = "",
  icon,
  iconPosition = "left",
  ...props
}) => {
  return (
    <span
      className={`inline-flex items-center font-medium rounded-full shadow-sm transition-all duration-200 hover:shadow-md ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {icon && iconPosition === "left" && (
        <span className="mr-1">{icon}</span>
      )}
      {children}
      {icon && iconPosition === "right" && (
        <span className="ml-1">{icon}</span>
      )}
    </span>
  );
};

export default Badge;
