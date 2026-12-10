import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "react-hot-toast";
import {
  CurrencyDollarIcon,
  CalendarIcon,
  DocumentArrowDownIcon,
  EyeIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";
import {
  fetchEmployeePayslips,
} from "../../store/slices/employeeSlice";
import { Input } from "../../components/shared";
const EmployeePayslips = () => {
  const dispatch = useDispatch();
  const { payslips } = useSelector((state) => state.employee);
  const { user } = useSelector((state) => state.auth);
  
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [selectedPayslip, setSelectedPayslip] = useState(null);
  const [showPayslipModal, setShowPayslipModal] = useState(false);

  useEffect(() => {
    dispatch(fetchEmployeePayslips({ month: selectedMonth }));
  }, [dispatch, selectedMonth]);

  const handleViewPayslip = (payslip) => {
    setSelectedPayslip(payslip);
    setShowPayslipModal(true);
  };

  const handleDownloadPayslip = async (payslipId) => {
    try {
      // TODO: Implement download functionality
      toast.success("Download functionality coming soon!");
    } catch (error) {
      toast.error("Failed to download payslip");
    }
  };

  const formatCurrency = (amount) => {
    if (!amount) return '$0.00';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getMonthName = (monthString) => {
    if (!monthString) return '';
    const [year, month] = monthString.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 rounded-lg p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Payslips</h1>
        <p className="text-emerald-100">
          View and download your monthly payslips
        </p>
      </div>

      {/* Month Selector */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center space-x-4">
          <label className="text-sm font-medium text-gray-700">
            Select Month:
          </label>
          <Input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <span className="text-gray-600">
            {getMonthName(selectedMonth)}
          </span>
        </div>
      </div>

      {/* Payslip Summary */}
      {payslips.records.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <div className="text-3xl font-bold text-emerald-600">
              {formatCurrency(
                payslips.records.reduce((total, record) => {
                  // If grossPay is null, calculate it from components
                  if (record.grossPay) return total + parseFloat(record.grossPay);
                  
                  const basicSalary = parseFloat(record.basicSalary) || 0;
                  const houseRent = parseFloat(record.houseRentAllowance) || 0;
                  const transport = parseFloat(record.transportAllowance) || 0;
                  const meal = parseFloat(record.mealAllowance) || 0;
                  const otherAllowances = parseFloat(record.otherAllowances) || 0;
                  const overtimePay = parseFloat(record.overtimePay) || 0;
                  const bonus = parseFloat(record.bonus) || 0;
                  const incentives = parseFloat(record.incentives) || 0;
                  
                  return total + basicSalary + houseRent + transport + meal + otherAllowances + overtimePay + bonus + incentives;
                }, 0)
              )}
            </div>
            <div className="text-sm text-gray-500">Total Gross Pay</div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <div className="text-3xl font-bold text-blue-600">
              {formatCurrency(
                payslips.records.reduce((total, record) => {
                  // If netPay is null, calculate it
                  if (record.netPay) return total + parseFloat(record.netPay);
                  
                  const basicSalary = parseFloat(record.basicSalary) || 0;
                  const houseRent = parseFloat(record.houseRentAllowance) || 0;
                  const transport = parseFloat(record.transportAllowance) || 0;
                  const meal = parseFloat(record.mealAllowance) || 0;
                  const otherAllowances = parseFloat(record.otherAllowances) || 0;
                  const overtimePay = parseFloat(record.overtimePay) || 0;
                  const bonus = parseFloat(record.bonus) || 0;
                  const incentives = parseFloat(record.incentives) || 0;
                  
                  const grossPay = basicSalary + houseRent + transport + meal + otherAllowances + overtimePay + bonus + incentives;
                  
                  const taxDeduction = parseFloat(record.taxDeduction) || 0;
                  const pensionContribution = parseFloat(record.pensionContribution) || 0;
                  const insuranceDeduction = parseFloat(record.insuranceDeduction) || 0;
                  const loanDeduction = parseFloat(record.loanDeduction) || 0;
                  const advanceDeduction = parseFloat(record.advanceDeduction) || 0;
                  const otherDeductions = parseFloat(record.otherDeductions) || 0;
                  const leaveDeduction = parseFloat(record.leaveDeduction) || 0;
                  
                  const totalDeductions = taxDeduction + pensionContribution + insuranceDeduction + loanDeduction + advanceDeduction + otherDeductions + leaveDeduction;
                  
                  return total + (grossPay - totalDeductions);
                }, 0)
              )}
            </div>
            <div className="text-sm text-gray-500">Total Net Pay</div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <div className="text-3xl font-bold text-red-600">
              {formatCurrency(
                payslips.records.reduce((total, record) => {
                  // If totalDeductions is null, calculate it
                  if (record.totalDeductions) return total + parseFloat(record.totalDeductions);
                  
                  const taxDeduction = parseFloat(record.taxDeduction) || 0;
                  const pensionContribution = parseFloat(record.pensionContribution) || 0;
                  const insuranceDeduction = parseFloat(record.insuranceDeduction) || 0;
                  const loanDeduction = parseFloat(record.loanDeduction) || 0;
                  const advanceDeduction = parseFloat(record.advanceDeduction) || 0;
                  const otherDeductions = parseFloat(record.otherDeductions) || 0;
                  const leaveDeduction = parseFloat(record.leaveDeduction) || 0;
                  
                  return total + taxDeduction + pensionContribution + insuranceDeduction + loanDeduction + advanceDeduction + otherDeductions + leaveDeduction;
                }, 0)
              )}
            </div>
            <div className="text-sm text-gray-500">Total Deductions</div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <div className="text-3xl font-bold text-purple-600">
              {payslips.records.reduce((total, record) => total + (record.workingDays || 0), 0)}
            </div>
            <div className="text-sm text-gray-500">Total Working Days</div>
          </div>
        </div>
      )}

      {/* Payslips List */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold">Payslip Records</h2>
        </div>
        
        {payslips.loading ? (
          <div className="p-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mx-auto"></div>
            <p className="mt-2 text-gray-500">Loading payslips...</p>
          </div>
        ) : payslips.error ? (
          <div className="p-6 text-center text-red-500">
            <p>Error loading payslips: {payslips.error}</p>
          </div>
        ) : payslips.records.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            <p>No payslips found for the selected month</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Month
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Gross Pay
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Net Pay
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Working Days
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {payslips.records.map((payslip) => (
                  <tr key={payslip.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {payslip.payrollPeriod}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(payslip.grossPay)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(payslip.netPay)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {payslip.workingDays || 0} days
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        payslip.status === 'approved' ? 'bg-green-100 text-green-800' :
                        payslip.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        payslip.status === 'rejected' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {payslip.status?.charAt(0).toUpperCase() + payslip.status?.slice(1) || 'Unknown'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleViewPayslip(payslip)}
                          className="text-blue-600 hover:text-blue-900 flex items-center"
                        >
                          <EyeIcon className="h-4 w-4 mr-1" />
                          View
                        </button>
                        <button
                          onClick={() => handleDownloadPayslip(payslip.id)}
                          className="text-emerald-600 hover:text-emerald-900 flex items-center"
                        >
                          <DocumentArrowDownIcon className="h-4 w-4 mr-1" />
                          Download
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Payslip Detail Modal */}
      {showPayslipModal && selectedPayslip && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Payslip Details</h2>
              <button
                onClick={() => setShowPayslipModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Payslip Header */}
            <div className="border-b border-gray-200 pb-4 mb-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {user?.firstName} {user?.lastName}
                  </h3>
                  <p className="text-gray-600">Employee ID: {user?.username}</p>
                  <p className="text-gray-600">Department: {user?.department?.name || 'N/A'}</p>
                </div>
                <div className="text-right">
                  <p className="text-gray-600">Pay Period:</p>
                  <p className="font-medium">{selectedPayslip.payrollPeriod}</p>
                  <p className="text-gray-600">Pay Date: {formatDate(selectedPayslip.payDate)}</p>
                  <p className="text-gray-600">Status: <span className={`font-medium ${
                    selectedPayslip.status === 'approved' ? 'text-green-600' :
                    selectedPayslip.status === 'pending' ? 'text-yellow-600' :
                    selectedPayslip.status === 'rejected' ? 'text-red-600' :
                    'text-gray-600'
                  }`}>{selectedPayslip.status?.charAt(0).toUpperCase() + selectedPayslip.status?.slice(1)}</span></p>
                </div>
              </div>
            </div>

            {/* Earnings */}
            <div className="mb-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-3">Earnings</h4>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-600">Basic Salary</p>
                    <p className="font-medium">{formatCurrency(selectedPayslip.basicSalary)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">House Rent Allowance</p>
                    <p className="font-medium">{formatCurrency(selectedPayslip.houseRentAllowance)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Transport Allowance</p>
                    <p className="font-medium">{formatCurrency(selectedPayslip.transportAllowance)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Meal Allowance</p>
                    <p className="font-medium">{formatCurrency(selectedPayslip.mealAllowance)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Other Allowances</p>
                    <p className="font-medium">{formatCurrency(selectedPayslip.otherAllowances)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Overtime Pay</p>
                    <p className="font-medium">{formatCurrency(selectedPayslip.overtimePay)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Bonus</p>
                    <p className="font-medium">{formatCurrency(selectedPayslip.bonus)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Incentives</p>
                    <p className="font-medium">{formatCurrency(selectedPayslip.incentives)}</p>
                  </div>
                </div>
                <div className="border-t border-gray-200 mt-3 pt-3">
                  <div className="flex justify-between">
                    <span className="font-semibold">Total Earnings (Gross Pay)</span>
                    <span className="font-semibold text-lg">{formatCurrency(selectedPayslip.grossPay)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Deductions */}
            <div className="mb-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-3">Deductions</h4>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-600">Tax Deduction</p>
                    <p className="font-medium">{formatCurrency(selectedPayslip.taxDeduction)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Pension Contribution</p>
                    <p className="font-medium">{formatCurrency(selectedPayslip.pensionContribution)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Insurance Deduction</p>
                    <p className="font-medium">{formatCurrency(selectedPayslip.insuranceDeduction)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Loan Deduction</p>
                    <p className="font-medium">{formatCurrency(selectedPayslip.loanDeduction)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Advance Deduction</p>
                    <p className="font-medium">{formatCurrency(selectedPayslip.advanceDeduction)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Other Deductions</p>
                    <p className="font-medium">{formatCurrency(selectedPayslip.otherDeductions)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Leave Deduction</p>
                    <p className="font-medium">{formatCurrency(selectedPayslip.leaveDeduction)}</p>
                  </div>
                </div>
                <div className="border-t border-gray-200 mt-3 pt-3">
                  <div className="flex justify-between">
                    <span className="font-semibold">Total Deductions</span>
                    <span className="font-semibold text-lg text-red-600">{formatCurrency(selectedPayslip.totalDeductions)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Working Days & Overtime */}
            <div className="mb-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-3">Working Details</h4>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-600">Total Working Days</p>
                    <p className="font-medium">{selectedPayslip.workingDays || 0} days</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Actual Working Days</p>
                    <p className="font-medium">{selectedPayslip.actualWorkingDays || 0} days</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Overtime Hours</p>
                    <p className="font-medium">{selectedPayslip.overtimeHours || 0} hours</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Overtime Rate</p>
                    <p className="font-medium">{formatCurrency(selectedPayslip.overtimeRate || 0)}/hour</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Information */}
            {selectedPayslip.paymentMethod && (
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-3">Payment Information</h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-gray-600">Payment Method</p>
                      <p className="font-medium">{selectedPayslip.paymentMethod?.replace('_', ' ').toUpperCase()}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Bank Account</p>
                      <p className="font-medium">{selectedPayslip.bankAccount || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Payment Reference</p>
                      <p className="font-medium">{selectedPayslip.paymentReference || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Payment Date</p>
                      <p className="font-medium">{selectedPayslip.paymentDate ? formatDate(selectedPayslip.paymentDate) : 'N/A'}</p>
                    </div>
                  </div>
                  {selectedPayslip.paymentNotes && (
                    <div className="mt-4">
                      <p className="text-gray-600">Payment Notes</p>
                      <p className="font-medium">{selectedPayslip.paymentNotes}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Net Pay */}
            <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-200">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-emerald-900">Net Pay</span>
                <span className="text-2xl font-bold text-emerald-600">{formatCurrency(selectedPayslip.netPay)}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-gray-200">
              <button
                onClick={() => setShowPayslipModal(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
              >
                Close
              </button>
              <button
                onClick={() => handleDownloadPayslip(selectedPayslip.id)}
                className="px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 flex items-center"
              >
                <DocumentArrowDownIcon className="h-4 w-4 mr-2" />
                Download PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeePayslips;
