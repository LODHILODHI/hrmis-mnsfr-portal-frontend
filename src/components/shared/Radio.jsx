import React from "react";

const Radio = ({
  label,
  name,
  value,
  checked,
  onChange,
  error,
  className = "",
  ...props
}) => {
  return (
    <div className={`relative flex items-start ${className}`}>
      <div className="flex items-center h-5">
        <Input
          id={`${name}-${value}`}
          name={name}
          type="radio"
          value={value}
          checked={checked}
          onChange={onChange}
          className={`h-4 w-4 border-gray-300 ${
            error
              ? "text-red-600 focus:ring-red-500"
              : "text-primary-600 focus:ring-primary-500"
          }`}
          {...props}
        />
      </div>
      <div className="ml-3 text-sm">
        <label
          htmlFor={`${name}-${value}`}
          className="font-medium text-gray-700"
        >
          {label}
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

export default Radio;
