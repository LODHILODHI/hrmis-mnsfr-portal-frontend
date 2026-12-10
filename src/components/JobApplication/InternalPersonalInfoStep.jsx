import React, { useState, useEffect } from "react";
import { UserIcon, CheckCircleIcon } from "@heroicons/react/24/outline";
import { Input } from "../../components/shared";
import { employeeSelfServiceAPI } from "../../api/employeeSelfService";
import { toast } from "react-hot-toast";

const InternalPersonalInfoStep = ({ formData, errors, handleInputChange, onEmployeeFound }) => {
  const [loading, setLoading] = useState(true);
  const [employeeData, setEmployeeData] = useState(null);

  useEffect(() => {
    fetchEmployeeData();
  }, []);

  const fetchEmployeeData = async () => {
    try {
      const response = await employeeSelfServiceAPI.getMyProfile();
      console.log("Employee profile response:", response);
      
      // Handle the nested data structure
      const employee = response.data?.employee || response.data;
      
      if (employee) {
        console.log("Employee data found:", employee);
        
        // Auto-fill form with employee data
        const employeeData = {
          firstName: employee.firstName,
          lastName: employee.lastName,
          middleName: employee.middleName || "",
          email: employee.email,
          phone: employee.phone,
          nationalId: employee.nationalId,
          dateOfBirth: employee.dateOfBirth,
          address: employee.address,
          city: employee.city,
          state: employee.state,
          postalCode: employee.postalCode,
          country: employee.country,
          employeeId: employee.employeeId,
          applicantType: "internal",
        };

        console.log("Employee data to populate:", employeeData);

        // Update form data
        Object.keys(employeeData).forEach(key => {
          handleInputChange(key, employeeData[key]);
        });

        setEmployeeData(employee);
        onEmployeeFound(employee);
        toast.success("Employee information loaded successfully!");
      } else {
        console.log("No employee data found in response");
        toast.error("No employee data found. Please contact HR.");
      }
    } catch (error) {
      console.error("Error fetching employee data:", error);
      toast.error("Failed to load your employee information. Please contact HR if this persists.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="border-b border-gray-200 pb-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <UserIcon className="h-6 w-6 mr-2 text-primary-600" />
            Internal Employee Application
          </h2>
          <p className="text-gray-600 mt-1">
            Loading your employee information...
          </p>
        </div>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-4">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <UserIcon className="h-6 w-6 mr-2 text-primary-600" />
          Internal Employee Application
        </h2>
        <p className="text-gray-600 mt-1">
          Your employee information has been automatically loaded from your profile
        </p>
      </div>

      {/* Employee Information Confirmation */}
      {employeeData && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <CheckCircleIcon className="h-5 w-5 text-green-500 mr-3" />
            <div>
              <h3 className="text-sm font-medium text-green-800">
                Employee Information Loaded
              </h3>
              <p className="text-sm text-green-700 mt-1">
                {employeeData.firstName} {employeeData.lastName} ({employeeData.employeeId}) - {employeeData.department?.name || 'Department not specified'}
              </p>
              <p className="text-xs text-green-600 mt-1">
                Position: {employeeData.position || 'N/A'} | Email: {employeeData.email}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Form Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="First Name"
          value={formData.firstName}
          onChange={(e) => handleInputChange("firstName", e.target.value)}
          error={errors.firstName}
          required
        />
        <Input
          label="Last Name"
          value={formData.lastName}
          onChange={(e) => handleInputChange("lastName", e.target.value)}
          error={errors.lastName}
          required
        />
        <Input
          label="Middle Name"
          value={formData.middleName}
          onChange={(e) => handleInputChange("middleName", e.target.value)}
        />
        <Input
          label="Email"
          type="email"
          value={formData.email}
          onChange={(e) => handleInputChange("email", e.target.value)}
          error={errors.email}
          required
        />
        <Input
          label="Phone Number"
          value={formData.phone}
          onChange={(e) => handleInputChange("phone", e.target.value)}
          error={errors.phone}
          required
        />
        <Input
          label="National ID"
          value={formData.nationalId}
          onChange={(e) => handleInputChange("nationalId", e.target.value)}
          placeholder="Your national identification number"
          required
        />
        <Input
          label="Date of Birth"
          type="date"
          value={formData.dateOfBirth}
          onChange={(e) => handleInputChange("dateOfBirth", e.target.value)}
        />
        <Input
          label="Employee ID"
          value={formData.employeeId}
          onChange={(e) => handleInputChange("employeeId", e.target.value)}
          error={errors.employeeId}
          required
          placeholder="Your employee ID"
        />
        <div className="md:col-span-2">
          <Input
            label="Address"
            value={formData.address}
            onChange={(e) => handleInputChange("address", e.target.value)}
            error={errors.address}
            required
            placeholder="Please provide your complete address..."
          />
        </div>
        <Input
          label="City"
          value={formData.city}
          onChange={(e) => handleInputChange("city", e.target.value)}
        />
        <Input
          label="State"
          value={formData.state}
          onChange={(e) => handleInputChange("state", e.target.value)}
        />
        <Input
          label="Postal Code"
          value={formData.postalCode}
          onChange={(e) => handleInputChange("postalCode", e.target.value)}
        />
        <Input
          label="Country"
          value={formData.country}
          onChange={(e) => handleInputChange("country", e.target.value)}
        />
      </div>
    </div>
  );
};

export default InternalPersonalInfoStep;
