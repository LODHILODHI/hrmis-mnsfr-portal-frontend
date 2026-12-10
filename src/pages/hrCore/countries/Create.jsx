import React from "react";
import GenericForm from "../genericForm";
import { countriesAPI } from "../../../api/hrCore";

const CountryCreate = () => {
  const fields = [
    {
      name: "name",
      label: "Country Name",
      type: "text",
      required: true,
      placeholder: "Enter country name",
    },
    {
      name: "code",
      label: "Code",
      type: "text",
      required: true,
      placeholder: "Enter 2-letter country code",
    },
    {
      name: "code3",
      label: "3-Letter Code",
      type: "text",
      placeholder: "Enter 3-letter country code",
    },
    {
      name: "phoneCode",
      label: "Phone Code",
      type: "text",
      placeholder: "Enter phone country code",
    },
    {
      name: "currency",
      label: "Currency",
      type: "text",
      placeholder: "Enter currency code",
    },
    {
      name: "currencySymbol",
      label: "Currency Symbol",
      type: "text",
      placeholder: "Enter currency symbol",
    },
    {
      name: "timezone",
      label: "Timezone",
      type: "text",
      placeholder: "Enter timezone",
    },
    {
      name: "region",
      label: "Region",
      type: "text",
      placeholder: "Enter region",
    },
    {
      name: "subRegion",
      label: "Sub Region",
      type: "text",
      placeholder: "Enter sub region",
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
      title="Country"
      api={countriesAPI}
      fields={fields}
      basePath="/hr-core/countries"
      isEdit={false}
    />
  );
};

export default CountryCreate;
