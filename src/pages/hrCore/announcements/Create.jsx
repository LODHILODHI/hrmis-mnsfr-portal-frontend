import React from "react";
import GenericForm from "../genericForm";
import { announcementsAPI } from "../../../api/hrCore";

const AnnouncementCreate = () => {
  const fields = [
    {
      name: "title",
      label: "Announcement Title",
      type: "text",
      required: true,
      placeholder: "Enter announcement title (5-200 characters)",
      minLength: 5,
      maxLength: 200,
    },
    {
      name: "content",
      label: "Content",
      type: "textarea",
      required: true,
      placeholder: "Enter announcement content",
      rows: 6,
    },
    {
      name: "summary",
      label: "Summary",
      type: "textarea",
      placeholder: "Enter announcement summary",
      rows: 3,
    },
    {
      name: "category",
      label: "Category",
      type: "select",
      required: true,
      options: [
        { value: "general", label: "General" },
        { value: "hr", label: "HR" },
        { value: "policy", label: "Policy" },
        { value: "event", label: "Event" },
        { value: "maintenance", label: "Maintenance" },
        { value: "security", label: "Security" },
        { value: "other", label: "Other" },
      ],
    },
    {
      name: "priority",
      label: "Priority",
      type: "select",
      required: true,
      options: [
        { value: "low", label: "Low" },
        { value: "normal", label: "Normal" },
        { value: "high", label: "High" },
        { value: "urgent", label: "Urgent" },
      ],
    },
    {
      name: "targetAudience",
      label: "Target Audience",
      type: "select",
      required: true,
      options: [
        { value: "all", label: "All" },
        { value: "employees", label: "Employees" },
        { value: "managers", label: "Managers" },
        { value: "hr", label: "HR" },
        { value: "specific", label: "Specific" },
      ],
    },
    {
      name: "publishDate",
      label: "Publish Date",
      type: "datetime-local",
      required: true,
    },
    {
      name: "expiryDate",
      label: "Expiry Date",
      type: "datetime-local",
    },
    {
      name: "isSticky",
      label: "Sticky Announcement",
      type: "checkbox",
    },
    {
      name: "allowComments",
      label: "Allow Comments",
      type: "checkbox",
    },
    {
      name: "requireAcknowledgement",
      label: "Require Acknowledgement",
      type: "checkbox",
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      required: true,
      options: [
        { value: "draft", label: "Draft" },
        { value: "published", label: "Published" },
      ],
    },
  ];

  return (
    <GenericForm
      title="Announcement"
      api={announcementsAPI}
      fields={fields}
      basePath="/hr-core/announcements"
      isEdit={false}
    />
  );
};

export default AnnouncementCreate;
