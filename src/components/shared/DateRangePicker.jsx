import React from "react";
import { format, isValid } from "date-fns";

const DateRangePicker = ({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
}) => {
  const formatDate = (date) => {
    if (!date) return "";
    const dateObj = new Date(date);
    return isValid(dateObj) ? format(dateObj, "yyyy-MM-dd") : "";
  };

  return (
    <div className="flex items-center space-x-2">
      <div>
        <label
          htmlFor="startDate"
          className="block text-sm font-medium text-gray-700"
        >
          Start Date
        </label>
        <Input
          type="date"
          id="startDate"
          value={formatDate(startDate)}
          onChange={(e) => onStartDateChange(e.target.value)}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
        />
      </div>
      <div>
        <label
          htmlFor="endDate"
          className="block text-sm font-medium text-gray-700"
        >
          End Date
        </label>
        <Input
          type="date"
          id="endDate"
          value={formatDate(endDate)}
          onChange={(e) => onEndDateChange(e.target.value)}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
        />
      </div>
    </div>
  );
};

export default DateRangePicker;
