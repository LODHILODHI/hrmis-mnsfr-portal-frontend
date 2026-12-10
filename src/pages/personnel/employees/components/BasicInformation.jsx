import React, { useState, useEffect } from "react";
import { CheckIcon } from "@heroicons/react/24/outline";
import { LoadingSpinner, Input, TextArea } from "../../../../components/shared";
import { agencyAPI } from "../../../../api/agency";
import { departmentAPI } from "../../../../api/departments";

const BasicInformation = ({
  basicFormData,
  basicSaving,
  departments,
  locations,
  religions,
  bloodGroups,
  countries,
  handleBasicFormChange,
  handleBasicFormSubmit,
}) => {
  const [agencies, setAgencies] = useState([]);
  const [filteredDepartments, setFilteredDepartments] = useState([]);
  const [loadingDepartments, setLoadingDepartments] = useState(false);

  useEffect(() => {
    fetchAgencies();
  }, []);

  useEffect(() => {
    if (basicFormData.agency_id) {
      fetchDepartmentsByAgency(basicFormData.agency_id);
    } else {
      setFilteredDepartments([]);
    }
  }, [basicFormData.agency_id]);

  const fetchAgencies = async () => {
    try {
      const response = await agencyAPI.getAllAgencies();
      const agenciesData = response.data?.data?.agencies || response.data?.agencies || [];
      setAgencies(agenciesData);
    } catch (error) {
      console.error("Error fetching agencies:", error);
      setAgencies([]);
    }
  };

  const fetchDepartmentsByAgency = async (agencyId) => {
    try {
      setLoadingDepartments(true);
      const response = await departmentAPI.getDepartmentsByAgency(agencyId);
      setFilteredDepartments(response.data?.data?.departments || response.data?.departments || []);
    } catch (error) {
      console.error("Error fetching departments:", error);
      setFilteredDepartments([]);
    } finally {
      setLoadingDepartments(false);
    }
  };
  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Basic Information
        </h3>
        <form onSubmit={handleBasicFormSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* First Name */}
            <Input
              label="First Name"
              name="firstName"
              type="text"
              value={basicFormData.firstName}
              onChange={handleBasicFormChange}
              required
            />

            {/* Last Name */}
            <Input
              label="Last Name"
              name="lastName"
              type="text"
              value={basicFormData.lastName}
              onChange={handleBasicFormChange}
              required
            />

            {/* Contract Number */}
            <Input
              label="Contract Number"
              name="contractNo"
              type="text"
              value={basicFormData.contractNo}
              onChange={handleBasicFormChange}
            />

            {/* Employee ID */}
            <Input
              label="Employee ID"
              name="employeeId"
              type="text"
              value={basicFormData.employeeId}
              onChange={handleBasicFormChange}
              required
            />

            {/* National ID */}
            <Input
              label="National ID"
              name="nationalId"
              type="text"
              value={basicFormData.nationalId}
              onChange={handleBasicFormChange}
              placeholder="Enter national identification number"
            />

            {/* Gender */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Gender
              </label>
              <select
                name="gender"
                value={basicFormData.gender}
                onChange={handleBasicFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            {/* Date of Birth */}
            <Input
              label="Date of Birth"
              name="dateOfBirth"
              type="date"
              value={basicFormData.dateOfBirth}
              onChange={handleBasicFormChange}
            />

            {/* Employment Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Status
              </label>
              <select
                name="employmentStatus"
                value={basicFormData.employmentStatus}
                onChange={handleBasicFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="terminated">Terminated</option>
                <option value="resigned">Resigned</option>
                <option value="retired">Retired</option>
              </select>
            </div>

            {/* Marital Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Marital Status
              </label>
              <select
                name="maritalStatus"
                value={basicFormData.maritalStatus}
                onChange={handleBasicFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Marital Status</option>
                <option value="single">Single</option>
                <option value="married">Married</option>
                <option value="divorced">Divorced</option>
                <option value="widowed">Widowed</option>
              </select>
            </div>


            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Location
              </label>
              <select
                name="locationId"
                value={basicFormData.locationId}
                onChange={handleBasicFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Location</option>
                {locations.map((location) => (
                  <option key={location.id} value={location.id}>
                    {location.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Agency */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Agency
              </label>
              <select
                name="agency_id"
                value={basicFormData.agency_id}
                onChange={handleBasicFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Agency</option>
                {agencies.map((agency) => (
                  <option key={agency.id} value={agency.id}>
                    {agency.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Department */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Department
              </label>
              <select
                name="department_id"
                value={basicFormData.department_id}
                onChange={handleBasicFormChange}
                disabled={!basicFormData.agency_id || loadingDepartments}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:cursor-not-allowed"
              >
                <option value="">
                  {loadingDepartments 
                    ? "Loading departments..." 
                    : !basicFormData.agency_id 
                      ? "Select Agency first" 
                      : "Select Department"}
                </option>
                {filteredDepartments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Religion */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Religion
              </label>
              <select
                name="religionId"
                value={basicFormData.religionId}
                onChange={handleBasicFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Religion</option>
                {religions.map((religion) => (
                  <option key={religion.id} value={religion.id}>
                    {religion.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Blood Group */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Blood Group
              </label>
              <select
                name="bloodGroupId"
                value={basicFormData.bloodGroupId}
                onChange={handleBasicFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Blood Group</option>
                {bloodGroups.map((bloodGroup) => (
                  <option key={bloodGroup.id} value={bloodGroup.id}>
                    {bloodGroup.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Nationality */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Nationality
              </label>
              <select
                name="nationalityId"
                value={basicFormData.nationalityId}
                onChange={handleBasicFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Nationality</option>
                {countries.map((country) => (
                  <option key={country.id} value={country.id}>
                    {country.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Citizenship */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Citizenship
              </label>
              <select
                name="citizenshipId"
                value={basicFormData.citizenshipId}
                onChange={handleBasicFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Citizenship</option>
                {countries.map((country) => (
                  <option key={country.id} value={country.id}>
                    {country.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Address - Full Width */}
            <div className="sm:col-span-2">
              <TextArea
                label="Address"
                name="address"
                value={basicFormData.address}
                onChange={handleBasicFormChange}
                rows={3}
              />
            </div>

            {/* City */}
            <Input
              label="City"
              name="city"
              type="text"
              value={basicFormData.city}
              onChange={handleBasicFormChange}
            />

            {/* State */}
            <Input
              label="State"
              name="state"
              type="text"
              value={basicFormData.state}
              onChange={handleBasicFormChange}
            />

            {/* Zip Code */}
            <Input
              label="Zip Code"
              name="postalCode"
              type="text"
              value={basicFormData.postalCode}
              onChange={handleBasicFormChange}
            />

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Email *
              </label>
              <Input
                type="email"
                name="email"
                value={basicFormData.email}
                onChange={handleBasicFormChange}
                required
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Phone
              </label>
              <Input
                type="tel"
                name="phone"
                value={basicFormData.phone}
                onChange={handleBasicFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={basicSaving}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {basicSaving ? (
                <LoadingSpinner size="sm" />
              ) : (
                <CheckIcon className="h-4 w-4 mr-2" />
              )}
              {basicSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BasicInformation;
