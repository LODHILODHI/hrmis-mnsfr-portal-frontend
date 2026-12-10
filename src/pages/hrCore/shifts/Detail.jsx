import React from "react";
import { useParams } from "react-router-dom";
import GenericDetail from "../genericDetail";
import { shiftsAPI } from "../../../api/hrCore";
import ShiftAssignments from "./ShiftAssignments";

const ShiftDetail = () => {
  const { id } = useParams();
  const fields = [
    {
      name: "name",
      label: "Shift Name",
      type: "text",
    },
    {
      name: "code",
      label: "Code",
      type: "text",
    },
    {
      name: "type",
      label: "Type",
      type: "text",
    },
    {
      name: "startTime",
      label: "Start Time",
      type: "time",
    },
    {
      name: "endTime",
      label: "End Time",
      type: "time",
    },
    {
      name: "breakTime",
      label: "Break Time (minutes)",
      type: "number",
    },
    {
      name: "graceTime",
      label: "Grace Time (minutes)",
      type: "number",
    },
    {
      name: "overtimeEligible",
      label: "Overtime Eligible",
      type: "boolean",
    },
    {
      name: "overtimeStartAfter",
      label: "Overtime Start After (minutes)",
      type: "number",
    },
    {
      name: "description",
      label: "Description",
      type: "textarea",
    },
    {
      name: "status",
      label: "Status",
      type: "status",
    },
    {
      name: "createdAt",
      label: "Created At",
      type: "datetime",
    },
    {
      name: "updatedAt",
      label: "Updated At",
      type: "datetime",
    },
  ];

  return (
    <div className="space-y-6">
      <GenericDetail
        title="Shift"
        api={shiftsAPI}
        fields={fields}
        basePath="/hr-core/shifts"
      />
      
      {/* Shift Assignments */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Employee Assignments</h2>
        </div>
        <div className="p-6">
          <ShiftAssignments shiftId={id} />
        </div>
      </div>
    </div>
  );
};

export default ShiftDetail;
