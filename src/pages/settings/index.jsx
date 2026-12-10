import React, { useState, useEffect } from "react";
import { Switch } from "@headlessui/react";
import { settingsAPI } from "../../api";
import { toast } from "react-hot-toast";
import { Input } from "../../components/shared";

const Settings = () => {
  const [systemSettings, setSystemSettings] = useState(null);
  const [notificationSettings, setNotificationSettings] = useState(null);
  const [securitySettings, setSecuritySettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const [system, notifications, security] = await Promise.all([
          settingsAPI.getSystemSettings(),
          settingsAPI.getNotificationSettings(),
          settingsAPI.getSecuritySettings(),
        ]);

        setSystemSettings(system.data);
        setNotificationSettings(notifications.data);
        setSecuritySettings(security.data);
        setLoading(false);
      } catch (err) {
        const errorMessage =
          err.response?.data?.message || "Failed to fetch settings";
        setError(errorMessage);
        toast.error(errorMessage);
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>

      {/* General Settings */}
      <div className="card">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          General Settings
        </h2>
        <div className="space-y-4">
          <div>
            <label htmlFor="organization" className="label">
              Organization Name
            </label>
            <Input
              type="text"
              id="organization"
              className="input"
              placeholder="Enter organization name"
            />
          </div>
          <div>
            <label htmlFor="timezone" className="label">
              Timezone
            </label>
            <select id="timezone" className="input">
              <option value="UTC">UTC</option>
              <option value="EST">Eastern Time</option>
              <option value="CST">Central Time</option>
              <option value="MST">Mountain Time</option>
              <option value="PST">Pacific Time</option>
            </select>
          </div>
          <div>
            <label htmlFor="dateFormat" className="label">
              Date Format
            </label>
            <select id="dateFormat" className="input">
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
            </select>
          </div>
        </div>
      </div>

      {/* Security Settings */}
      <div className="card">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          Security Settings
        </h2>
        <div className="space-y-4">
          <div>
            <label htmlFor="sessionTimeout" className="label">
              Session Timeout (minutes)
            </label>
            <Input
              type="number"
              id="sessionTimeout"
              className="input"
              min="5"
              max="120"
              defaultValue="30"
            />
          </div>
          <div>
            <label htmlFor="passwordPolicy" className="label">
              Password Policy
            </label>
            <select id="passwordPolicy" className="input">
              <option value="standard">Standard</option>
              <option value="strict">Strict</option>
              <option value="custom">Custom</option>
            </select>
          </div>
          <div>
            <label htmlFor="mfa" className="label">
              Multi-Factor Authentication
            </label>
            <select id="mfa" className="input">
              <option value="disabled">Disabled</option>
              <option value="optional">Optional</option>
              <option value="required">Required</option>
            </select>
          </div>
        </div>
      </div>

      {/* Notification Settings */}
      <div className="card">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          Notification Settings
        </h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label htmlFor="emailNotifications" className="label">
                Email Notifications
              </label>
              <p className="text-sm text-gray-500">
                Receive email notifications for important updates
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label htmlFor="smsNotifications" className="label">
                SMS Notifications
              </label>
              <p className="text-sm text-gray-500">
                Receive SMS notifications for urgent updates
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button type="button" className="btn btn-primary">
          Save Changes
        </button>
      </div>
    </div>
  );
};

export default Settings;
