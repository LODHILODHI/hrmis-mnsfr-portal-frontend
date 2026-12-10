import React from "react";
import { UserIcon } from "@heroicons/react/24/outline";
import { Input, TextArea } from "../../components/shared";

const PersonalInfoStep = ({ formData, errors, handleInputChange }) => {
  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-4">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <UserIcon className="h-6 w-6 mr-2 text-primary-600" />
          Personal Information
        </h2>
        <p className="text-gray-600 mt-1">
          Please provide your basic personal information
        </p>
      </div>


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
          placeholder="Enter your national identification number"
        />
        <Input
          label="Date of Birth"
          type="date"
          value={formData.dateOfBirth}
          onChange={(e) => handleInputChange("dateOfBirth", e.target.value)}
        />
        <div className="md:col-span-2">
          <TextArea
            label="Address"
            value={formData.address}
            onChange={(e) => handleInputChange("address", e.target.value)}
            error={errors.address}
            rows={3}
            placeholder="Please provide your complete address..."
            required
          />
        </div>
      </div>
    </div>
  );
};

export default PersonalInfoStep;
