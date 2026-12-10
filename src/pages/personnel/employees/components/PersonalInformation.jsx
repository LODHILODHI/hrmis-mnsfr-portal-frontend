import React from "react";
import { CheckIcon } from "@heroicons/react/24/outline";
import { LoadingSpinner, Input, TextArea } from "../../../../components/shared";

const PersonalInformation = ({
  personalFormData,
  personalSaving,
  handlePersonalFormChange,
  handlePersonalFormSubmit,
}) => {
  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Bank Account Information
        </h3>
        <form onSubmit={handlePersonalFormSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* Account Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Account Title
              </label>
              <Input
                type="text"
                name="bankAccountTitle"
                value={personalFormData.bankAccountTitle}
                onChange={handlePersonalFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Account holder name"
              />
            </div>

            {/* Account Number */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Account Number
              </label>
              <Input
                type="text"
                name="bankAccountNumber"
                value={personalFormData.bankAccountNumber}
                onChange={handlePersonalFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Bank account number"
              />
            </div>

            {/* IBAN */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                IBAN
              </label>
              <Input
                type="text"
                name="bankIban"
                value={personalFormData.bankIban}
                onChange={handlePersonalFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="International Bank Account Number"
              />
            </div>

            {/* Bank Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Bank Name
              </label>
              <Input
                type="text"
                name="bankName"
                value={personalFormData.bankName}
                onChange={handlePersonalFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Bank name"
              />
            </div>

            {/* SWIFT Code */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                SWIFT Code
              </label>
              <Input
                type="text"
                name="bankSwiftCode"
                value={personalFormData.bankSwiftCode}
                onChange={handlePersonalFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="SWIFT/BIC code"
              />
            </div>

            {/* Branch Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Branch Name
              </label>
              <Input
                type="text"
                name="bankBranchName"
                value={personalFormData.bankBranchName}
                onChange={handlePersonalFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Bank branch name"
              />
            </div>

            {/* Branch Code */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Branch Code
              </label>
              <Input
                type="text"
                name="bankBranchCode"
                value={personalFormData.bankBranchCode}
                onChange={handlePersonalFormChange}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Bank branch code"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={personalSaving}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {personalSaving ? (
                <LoadingSpinner size="sm" />
              ) : (
                <CheckIcon className="h-4 w-4 mr-2" />
              )}
              {personalSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PersonalInformation;
