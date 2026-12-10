import React from "react";
import GenericForm from "../genericForm";
import { locationsAPI } from "../../../api/hrCore";

const LocationCreate = () => {
  const fields = [
    {
      name: "name",
      label: "Location Name",
      type: "text",
      required: true,
      placeholder: "Enter location name",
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
        { value: "head_office", label: "Head Office" },
        { value: "branch", label: "Branch" },
        { value: "regional", label: "Regional" },
        { value: "field_office", label: "Field Office" },
      ],
    },
    {
      name: "countryId",
      label: "Country",
      type: "select",
      required: true,
      placeholder: "Select country",
      options: [
        { value: 1, label: "Pakistan" },
        { value: 2, label: "United States" },
        { value: 3, label: "United Kingdom" },
        { value: 4, label: "Canada" },
        { value: 5, label: "India" },
      ],
    },
    {
      name: "address",
      label: "Address",
      type: "textarea",
      required: true,
      placeholder: "Enter full address",
      rows: 3,
    },
    {
      name: "city",
      label: "City",
      type: "text",
      required: true,
      placeholder: "Enter city",
    },
    {
      name: "state",
      label: "State",
      type: "text",
      placeholder: "Enter state/province",
    },
    {
      name: "postalCode",
      label: "Postal Code",
      type: "text",
      placeholder: "Enter postal code",
    },
    {
      name: "phone",
      label: "Phone",
      type: "text",
      placeholder: "Enter phone number",
    },
    {
      name: "email",
      label: "Email",
      type: "email",
      placeholder: "Enter email address",
    },
    {
      name: "contactPerson",
      label: "Contact Person",
      type: "text",
      placeholder: "Enter contact person name",
    },
    {
      name: "capacity",
      label: "Capacity",
      type: "number",
      placeholder: "Enter capacity",
      min: 0,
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
      title="Location"
      api={locationsAPI}
      fields={fields}
      basePath="/hr-core/locations"
      isEdit={false}
    />
  );
};

export default LocationCreate;
