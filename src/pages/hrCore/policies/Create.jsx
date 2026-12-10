import React from "react";
import GenericForm from "../genericForm";
import { policiesAPI } from "../../../api/hrCore";

const PolicyCreate = () => {
  const fields = [
    {
      name: "title",
      label: "Policy Title",
      type: "text",
      required: true,
      placeholder: "Enter policy title",
    },
    {
      name: "code",
      label: "Code",
      type: "text",
      required: true,
      placeholder: "Enter unique code (3-50 characters)",
      minLength: 3,
      maxLength: 50,
    },
    {
      name: "category",
      label: "Category",
      type: "select",
      required: true,
      options: [
        { value: "hr", label: "HR" },
        { value: "leave", label: "Leave" },
        { value: "attendance", label: "Attendance" },
        { value: "payroll", label: "Payroll" },
        { value: "performance", label: "Performance" },
        { value: "disciplinary", label: "Disciplinary" },
        { value: "general", label: "General" },
      ],
    },
    {
      name: "version",
      label: "Version",
      type: "text",
      required: true,
      placeholder: "Enter version (e.g., 1.0)",
    },
    {
      name: "content",
      label: "Content",
      type: "textarea",
      required: true,
      placeholder: "Enter policy content",
      rows: 6,
    },
    {
      name: "summary",
      label: "Summary",
      type: "textarea",
      placeholder: "Enter policy summary",
      rows: 3,
    },
    {
      name: "effectiveDate",
      label: "Effective Date",
      type: "date",
      required: true,
    },
    {
      name: "expiryDate",
      label: "Expiry Date",
      type: "date",
    },
    {
      name: "approvalRequired",
      label: "Approval Required",
      type: "checkbox",
    },
    {
      name: "approvalLevel",
      label: "Approval Level",
      type: "number",
      placeholder: "Enter approval level (1-5)",
      min: 1,
      max: 5,
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      required: true,
      options: [
        { value: "draft", label: "Draft" },
        { value: "review", label: "Review" },
        { value: "approved", label: "Approved" },
        { value: "published", label: "Published" },
      ],
    },
  ];

  return (
    <GenericForm
      title="Policy"
      api={policiesAPI}
      fields={fields}
      basePath="/hr-core/policies"
      isEdit={false}
    />
  );
};

export default PolicyCreate;
