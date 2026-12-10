import React, { useState, useEffect } from "react";
import { CheckIcon } from "@heroicons/react/24/outline";
import { LoadingSpinner, Input, TextArea } from "../../../../components/shared";
import { gradesAPI, payScalesAPI } from "../../../../api/hrCore";

const ContractInformation = ({
  contractFormData,
  contractSaving,
  employee,
  handleContractFormChange,
  handleContractFormSubmit,
}) => {
  const [grades, setGrades] = useState([]);
  const [payScales, setPayScales] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchGradesAndPayScales();
  }, []);

  const fetchGradesAndPayScales = async () => {
    try {
      setLoading(true);
      const [gradesResponse, payScalesResponse] = await Promise.all([
        gradesAPI.getActive(),
        payScalesAPI.getActive()
      ]);
      
      // Handle the specific API response structure
      const gradesData = gradesResponse.data?.data?.grades || [];
      const payScalesData = payScalesResponse.data?.data?.payScales || [];
      
      setGrades(Array.isArray(gradesData) ? gradesData : []);
      setPayScales(Array.isArray(payScalesData) ? payScalesData : []);
    } catch (error) {
      console.error("Error fetching grades and pay scales:", error);
      setGrades([]);
      setPayScales([]);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Contract Information
        </h3>
        <form onSubmit={handleContractFormSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Position
              </label>
              <Input
                type="text"
                name="position"
                value={contractFormData.position}
                onChange={handleContractFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Hire Date
              </label>
              <Input
                type="date"
                name="hireDate"
                value={contractFormData.hireDate}
                onChange={handleContractFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Employment Type
              </label>
              <select
                name="employmentType"
                value={contractFormData.employmentType}
                onChange={handleContractFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Employment Type</option>
                <option value="full-time">Full-Time</option>
                <option value="part-time">Part-Time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Salary
              </label>
              <Input
                type="number"
                name="salary"
                value={contractFormData.salary}
                onChange={handleContractFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Grade
              </label>
              <select
                name="gradeId"
                value={contractFormData.gradeId || ""}
                onChange={handleContractFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                disabled={loading}
              >
                <option value="">Select Grade</option>
                {Array.isArray(grades) && grades.map((grade) => (
                  <option key={grade.id} value={grade.id}>
                    {grade.name} (Level {grade.level})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Pay Scale
              </label>
              <select
                name="payScaleId"
                value={contractFormData.payScaleId || ""}
                onChange={handleContractFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                disabled={loading}
              >
                <option value="">Select Pay Scale</option>
                {Array.isArray(payScales) && payScales.map((scale) => (
                  <option key={scale.id} value={scale.id}>
                    {scale.name} ({scale.code}) - ${scale.basicSalary}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Authority of Appointment
              </label>
              <select
                name="authorityOfAppointment"
                value={contractFormData.authorityOfAppointment}
                onChange={handleContractFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Authority</option>
                <option value="psc">PSC (Public Service Commission)</option>
                <option value="psm">PSM (Public Service Manager)</option>
                <option value="ps_approval">PS Approval</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Date of First Employment
              </label>
              <Input
                type="date"
                name="dateOfFirstEmployment"
                value={contractFormData.dateOfFirstEmployment}
                onChange={handleContractFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Date of Present Employment
              </label>
              <Input
                type="date"
                name="dateOfPresentEmployment"
                value={contractFormData.dateOfPresentEmployment}
                onChange={handleContractFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            {employee.terminationDate && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Termination Date
                  </label>
                  <Input
                    type="date"
                    name="terminationDate"
                    value={contractFormData.terminationDate}
                    onChange={handleContractFormChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Termination Reason
                  </label>
                  <Input
                    type="text"
                    name="terminationReason"
                    value={contractFormData.terminationReason}
                    onChange={handleContractFormChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </>
            )}
            {employee.retirementDate && (
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Retirement Date
                </label>
                <Input
                  type="date"
                  name="retirementDate"
                  value={contractFormData.retirementDate}
                  onChange={handleContractFormChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            )}
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={contractSaving}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {contractSaving ? (
                <LoadingSpinner size="sm" />
              ) : (
                <CheckIcon className="h-4 w-4 mr-2" />
              )}
              {contractSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ContractInformation;
