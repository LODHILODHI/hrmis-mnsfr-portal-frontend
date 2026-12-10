import React, { useState, useEffect } from "react";
import GenericForm from "../genericForm";
import { payScalesAPI, gradesAPI } from "../../../api/hrCore";

const PayScaleCreate = () => {
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGrades = async () => {
      try {
        const response = await gradesAPI.getActive();
        const gradesData =
          response.data.data.grades || response.data.data || [];
        setGrades(gradesData);
      } catch (error) {
        console.error("Error fetching grades:", error);
        setGrades([]);
      } finally {
        setLoading(false);
      }
    };

    fetchGrades();
  }, []);

  const fields = [
    {
      name: "name",
      label: "Pay Scale Name",
      type: "text",
      required: true,
      placeholder: "Enter pay scale name",
    },
    {
      name: "code",
      label: "Code",
      type: "text",
      required: true,
      placeholder: "Enter unique code",
    },
    {
      name: "gradeId",
      label: "Grade",
      type: "select",
      required: true,
      options: grades.map((grade) => ({
        value: grade.id.toString(),
        label: grade.level
          ? `${grade.name} (Level ${grade.level})`
          : grade.name,
      })),
      disabled: loading,
    },
    {
      name: "basicSalary",
      label: "Basic Salary",
      type: "number",
      required: true,
      placeholder: "Enter basic salary",
      min: 0,
      step: 0.01,
    },
    {
      name: "maxSalary",
      label: "Maximum Salary",
      type: "number",
      placeholder: "Enter maximum salary",
      min: 0,
      step: 0.01,
    },
    {
      name: "incrementAmount",
      label: "Increment Amount",
      type: "number",
      placeholder: "Enter increment amount",
      min: 0,
      step: 0.01,
    },
    {
      name: "incrementPercentage",
      label: "Increment Percentage",
      type: "number",
      placeholder: "Enter increment percentage",
      min: 0,
      max: 100,
      step: 0.01,
    },
    {
      name: "totalSteps",
      label: "Total Steps",
      type: "number",
      required: true,
      placeholder: "Enter total steps",
      min: 1,
    },
    {
      name: "currentStep",
      label: "Current Step",
      type: "number",
      required: true,
      placeholder: "Enter current step",
      min: 1,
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
      title="Pay Scale"
      api={payScalesAPI}
      fields={fields}
      basePath="/hr-core/pay-scales"
      isEdit={false}
    />
  );
};

export default PayScaleCreate;
