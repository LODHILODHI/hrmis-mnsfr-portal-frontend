import React from "react";
import GenericForm from "../genericForm";
import { shiftsAPI } from "../../../api/hrCore";

const ShiftCreate = () => {
  const fields = [
    {
      name: "name",
      label: "Shift Name",
      type: "text",
      required: true,
      placeholder: "Enter shift name",
    },
    {
      name: "code",
      label: "Code",
      type: "text",
      required: true,
      placeholder: "Enter unique code",
    },
    {
      name: "type",
      label: "Type",
      type: "select",
      required: true,
      options: [
        { value: "day", label: "Day" },
        { value: "night", label: "Night" },
        { value: "rotating", label: "Rotating" },
        { value: "flexible", label: "Flexible" },
        { value: "split", label: "Split" },
      ],
    },
    {
      name: "startTime",
      label: "Start Time",
      type: "time",
      required: true,
    },
    {
      name: "endTime",
      label: "End Time",
      type: "time",
      required: true,
    },
    {
      name: "breakTime",
      label: "Break Time (minutes)",
      type: "number",
      placeholder: "Enter break time in minutes",
      min: 0,
    },
    {
      name: "graceTime",
      label: "Grace Time (minutes)",
      type: "number",
      placeholder: "Enter grace time in minutes",
      min: 0,
    },
    {
      name: "overtimeEligible",
      label: "Overtime Eligible",
      type: "checkbox",
    },
    {
      name: "overtimeStartAfter",
      label: "Overtime Start After (minutes)",
      type: "number",
      placeholder: "Enter overtime start time in minutes",
      min: 0,
    },
    {
      name: "description",
      label: "Description",
      type: "textarea",
      placeholder: "Enter description",
      rows: 3,
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      required: true,
      options: [
        { value: "active", label: "Active" },
        { value: "inactive", label: "Inactive" },
      ],
    },
  ];

  return (
    <GenericForm
      title="Shift"
      api={shiftsAPI}
      fields={fields}
      basePath="/hr-core/shifts"
      isEdit={false}
    />
  );
};

export default ShiftCreate;
