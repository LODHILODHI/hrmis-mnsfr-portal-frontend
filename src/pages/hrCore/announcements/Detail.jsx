import React from "react";
import GenericDetail from "../genericDetail";
import { announcementsAPI } from "../../../api/hrCore";

const AnnouncementDetail = () => {
  const fields = [
    {
      name: "title",
      label: "Announcement Title",
      type: "text",
    },
    {
      name: "content",
      label: "Content",
      type: "textarea",
    },
    {
      name: "summary",
      label: "Summary",
      type: "textarea",
    },
    {
      name: "category",
      label: "Category",
      type: "text",
    },
    {
      name: "priority",
      label: "Priority",
      type: "text",
    },
    {
      name: "targetAudience",
      label: "Target Audience",
      type: "text",
    },
    {
      name: "publishDate",
      label: "Publish Date",
      type: "datetime",
    },
    {
      name: "expiryDate",
      label: "Expiry Date",
      type: "datetime",
    },
    {
      name: "isSticky",
      label: "Sticky Announcement",
      type: "boolean",
    },
    {
      name: "allowComments",
      label: "Allow Comments",
      type: "boolean",
    },
    {
      name: "requireAcknowledgement",
      label: "Require Acknowledgement",
      type: "boolean",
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
    <GenericDetail
      title="Announcement"
      api={announcementsAPI}
      fields={fields}
      basePath="/hr-core/announcements"
    />
  );
};

export default AnnouncementDetail;
