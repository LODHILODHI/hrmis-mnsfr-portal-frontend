import axios from "./axios";

const settingsAPI = {
  getSystemSettings: () => axios.get("/settings/system"),
  updateSystemSettings: (data) => axios.put("/settings/system", data),
  getNotificationSettings: () => axios.get("/settings/notifications"),
  updateNotificationSettings: (data) =>
    axios.put("/settings/notifications", data),
  getSecuritySettings: () => axios.get("/settings/security"),
  updateSecuritySettings: (data) => axios.put("/settings/security", data),
  getAuditLogs: (params) => axios.get("/settings/audit-logs", { params }),
  getSystemHealth: () => axios.get("/settings/system-health"),
  getBackupStatus: () => axios.get("/settings/backup-status"),
  createBackup: () => axios.post("/settings/backup"),
};

export default settingsAPI;
