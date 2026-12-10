import React, { useState } from "react";

const Tooltip = ({
  children,
  content,
  position = "top",
  className = "",
  delay = 200,
  maxWidth = "200px",
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [timeoutId, setTimeoutId] = useState(null);

  const positions = {
    top: "bottom-full left-1/2 transform -translate-x-1/2 mb-2",
    bottom: "top-full left-1/2 transform -translate-x-1/2 mt-2",
    left: "right-full top-1/2 transform -translate-y-1/2 mr-2",
    right: "left-full top-1/2 transform -translate-y-1/2 ml-2",
    "top-left": "bottom-full left-0 mb-2",
    "top-right": "bottom-full right-0 mb-2",
    "bottom-left": "top-full left-0 mt-2",
    "bottom-right": "top-full right-0 mt-2",
  };

  const arrows = {
    top: "top-full left-1/2 transform -translate-x-1/2 border-t-gray-900",
    bottom: "bottom-full left-1/2 transform -translate-x-1/2 border-b-gray-900",
    left: "left-full top-1/2 transform -translate-y-1/2 border-l-gray-900",
    right: "right-full top-1/2 transform -translate-y-1/2 border-r-gray-900",
    "top-left": "top-full left-4 border-t-gray-900",
    "top-right": "top-full right-4 border-t-gray-900",
    "bottom-left": "bottom-full left-4 border-b-gray-900",
    "bottom-right": "bottom-full right-4 border-b-gray-900",
  };

  const handleMouseEnter = () => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    const id = setTimeout(() => setIsVisible(true), delay);
    setTimeoutId(id);
  };

  const handleMouseLeave = () => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    setIsVisible(false);
  };

  return (
    <div
      className={`relative inline-block ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
      {isVisible && (
        <div
          className={`absolute z-50 ${positions[position]} pointer-events-none`}
          style={{ maxWidth }}
        >
          <div className="bg-gray-900 text-white text-sm rounded-lg px-3 py-2 shadow-lg border border-gray-700">
            {content}
            <div
              className={`absolute w-0 h-0 border-4 border-transparent ${arrows[position]}`}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Tooltip;
