import React from "react";
import  Input  from "./Input";
const Checkbox = ({
  label,
  name,
  checked,
  onChange,
  error,
  className = "",
  required = false,
  ...props
}) => {
  return (
    <div className={`relative flex items-start ${className}`}>
      <div className="flex items-center h-5">
        <Input
          id={name}
          name={name}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className={`h-4 w-4 rounded ${
            error
              ? "border-red-300 text-red-600 focus:ring-red-500"
              : "border-gray-300 text-primary-600 focus:ring-primary-500"
          }`}
          {...props}
        />
      </div>
      <div className="ml-3 text-sm">
        <label htmlFor={name} className="font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
        {error && (
          <p className="text-red-600" id={`${name}-error`}>
            {error}
          </p>
        )}
      </div>
    </div>
  );
};

export default Checkbox;
