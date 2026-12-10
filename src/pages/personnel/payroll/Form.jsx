import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import {
  ArrowLeftIcon,
  CurrencyDollarIcon,
  UserIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";
import { payrollAPI } from "../../../api/payroll";
import { employeeAPI } from "../../../api/employees";
import { LoadingSpinner, Input, TextArea } from "../../../components/shared";

const PayrollForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const isEditMode = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [formData, setFormData] = useState({
    employeeId: "",
    payrollPeriod: "",
    payDate: "",
    paymentMethod: "bank_transfer",
    bankAccount: "",
    baseSalary: "",
    workingDays: "",
    actualWorkingDays: "",
    hoursWorked: "",
    overtimeHours: "",
    overtimeRate: "",
    // Detailed Allowances
    houseRentAllowance: "",
    transportAllowance: "",
    mealAllowance: "",
    otherAllowances: "",
    // Additional Earnings
    bonus: "",
    incentives: "",
    // Detailed Deductions
    taxDeduction: "",
    pensionContribution: "",
    insuranceDeduction: "",
    loanDeduction: "",
    advanceDeduction: "",
    otherDeductions: "",
    // Leave Deductions
    leaveWithoutPay: "",
    leaveDeduction: "",
    // Calculated Fields
    grossPay: "",
    totalDeductions: "",
    netPay: "",
    // Payment Information
    paymentReference: "",
    paymentDate: "",
    paymentNotes: "",
    // Approval Information
    approvalNotes: "",
    // Additional Information
    remarks: "",
    status: "pending",
    notes: "",
  });

  useEffect(() => {
    fetchEmployees();
    if (isEditMode) {
      fetchPayroll();
    } else {
      // Set default values for new records
      setFormData(prev => ({
        ...prev,
        payDate: new Date().toISOString().split('T')[0],
        workingDays: 22, // Default working days in a month
        actualWorkingDays: 22, // Default actual working days
      }));
    }
  }, [id]);

  const fetchEmployees = async () => {
    try {
      const response = await employeeAPI.getAllEmployees();
      setEmployees(response.data?.employees || []);
    } catch (error) {
      console.error("Error fetching employees:", error);
    }
  };

  const fetchPayroll = async () => {
    try {
      setLoading(true);
      const response = await payrollAPI.getPayroll(id);
      const payroll = response.data.payroll;

      setFormData({
        employeeId: payroll.employeeId || "",
        payrollPeriod: payroll.payrollPeriod || "",
        payDate: payroll.payDate || "",
        paymentMethod: payroll.paymentMethod || "bank_transfer",
        bankAccount: payroll.bankAccount || "",
        baseSalary: payroll.baseSalary || "",
        workingDays: payroll.workingDays || "",
        actualWorkingDays: payroll.actualWorkingDays || "",
        hoursWorked: payroll.hoursWorked || "",
        overtimeHours: payroll.overtimeHours || "",
        overtimeRate: payroll.overtimeRate || "",
        // Detailed Allowances
        houseRentAllowance: payroll.houseRentAllowance || "",
        transportAllowance: payroll.transportAllowance || "",
        mealAllowance: payroll.mealAllowance || "",
        otherAllowances: payroll.otherAllowances || "",
        // Additional Earnings
        bonus: payroll.bonus || "",
        incentives: payroll.incentives || "",
        // Detailed Deductions
        taxDeduction: payroll.taxDeduction || "",
        pensionContribution: payroll.pensionContribution || "",
        insuranceDeduction: payroll.insuranceDeduction || "",
        loanDeduction: payroll.loanDeduction || "",
        advanceDeduction: payroll.advanceDeduction || "",
        otherDeductions: payroll.otherDeductions || "",
        // Leave Deductions
        leaveWithoutPay: payroll.leaveWithoutPay || "",
        leaveDeduction: payroll.leaveDeduction || "",
        // Calculated Fields
        grossPay: payroll.grossPay || "",
        totalDeductions: payroll.totalDeductions || "",
        netPay: payroll.netPay || "",
        // Payment Information
        paymentReference: payroll.paymentReference || "",
        paymentDate: payroll.paymentDate || "",
        paymentNotes: payroll.paymentNotes || "",
        // Approval Information
        approvalNotes: payroll.approvalNotes || "",
        // Additional Information
        remarks: payroll.remarks || "",
        status: payroll.status || "pending",
        notes: payroll.notes || "",
      });
    } catch (error) {
      toast.error("Failed to fetch payroll details");
      console.error("Error fetching payroll:", error);
      navigate("/personnel/payroll");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const calculateGrossPay = () => {
    const basicSalary = parseFloat(formData.baseSalary) || 0;
    const houseRent = parseFloat(formData.houseRentAllowance) || 0;
    const transport = parseFloat(formData.transportAllowance) || 0;
    const meal = parseFloat(formData.mealAllowance) || 0;
    const otherAllowances = parseFloat(formData.otherAllowances) || 0;
    const overtimePay = (parseFloat(formData.overtimeHours) || 0) * (parseFloat(formData.overtimeRate) || 0);
    const bonus = parseFloat(formData.bonus) || 0;
    const incentives = parseFloat(formData.incentives) || 0;

    return basicSalary + houseRent + transport + meal + otherAllowances + overtimePay + bonus + incentives;
  };

  const calculateTotalDeductions = () => {
    const tax = parseFloat(formData.taxDeduction) || 0;
    const pension = parseFloat(formData.pensionContribution) || 0;
    const insurance = parseFloat(formData.insuranceDeduction) || 0;
    const loan = parseFloat(formData.loanDeduction) || 0;
    const advance = parseFloat(formData.advanceDeduction) || 0;
    const other = parseFloat(formData.otherDeductions) || 0;
    const leave = parseFloat(formData.leaveDeduction) || 0;

    return tax + pension + insurance + loan + advance + other + leave;
  };

  const calculateNetPay = () => {
    const grossPay = calculateGrossPay();
    const totalDeductions = calculateTotalDeductions();
    return (grossPay - totalDeductions).toFixed(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const submitData = {
        employeeId: formData.employeeId,
        payrollPeriod: formData.payrollPeriod,
        payDate: formData.payDate || new Date().toISOString().split('T')[0],
        paymentMethod: formData.paymentMethod,
        bankAccount: formData.bankAccount,
        basicSalary: parseFloat(formData.baseSalary) || 0,
        workingDays: parseInt(formData.workingDays) || 0,
        actualWorkingDays: parseInt(formData.actualWorkingDays) || 0,
        // Detailed Allowances
        houseRentAllowance: parseFloat(formData.houseRentAllowance) || 0,
        transportAllowance: parseFloat(formData.transportAllowance) || 0,
        mealAllowance: parseFloat(formData.mealAllowance) || 0,
        otherAllowances: parseFloat(formData.otherAllowances) || 0,
        // Additional Earnings
        overtimeHours: parseFloat(formData.overtimeHours) || 0,
        overtimeRate: parseFloat(formData.overtimeRate) || 0,
        bonus: parseFloat(formData.bonus) || 0,
        incentives: parseFloat(formData.incentives) || 0,
        // Detailed Deductions
        taxDeduction: parseFloat(formData.taxDeduction) || 0,
        pensionContribution: parseFloat(formData.pensionContribution) || 0,
        insuranceDeduction: parseFloat(formData.insuranceDeduction) || 0,
        loanDeduction: parseFloat(formData.loanDeduction) || 0,
        advanceDeduction: parseFloat(formData.advanceDeduction) || 0,
        otherDeductions: parseFloat(formData.otherDeductions) || 0,
        // Leave Deductions
        leaveWithoutPay: parseFloat(formData.leaveWithoutPay) || 0,
        leaveDeduction: parseFloat(formData.leaveDeduction) || 0,
        // Payment Information
        paymentReference: formData.paymentReference,
        paymentDate: formData.paymentDate,
        paymentNotes: formData.paymentNotes,
        // Approval Information
        approvalNotes: formData.approvalNotes,
        // Additional Information
        remarks: formData.remarks,
        notes: formData.notes,
        status: formData.status,
      };

      if (isEditMode) {
        await payrollAPI.updatePayroll(id, submitData);
        toast.success("Payroll record updated successfully");
      } else {
        await payrollAPI.createPayroll(submitData);
        toast.success("Payroll record created successfully");
      }

      navigate("/personnel/payroll");
    } catch (error) {
      const message = isEditMode
        ? "Failed to update payroll record"
        : "Failed to create payroll record";
      toast.error(message);
      console.error("Error saving payroll:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEditMode) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center">
            <Link
              to="/personnel/payroll"
              className="mr-4 p-2 text-gray-400 hover:text-gray-600"
            >
              <ArrowLeftIcon className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {isEditMode ? "Edit Payroll Record" : "Add New Payroll Record"}
              </h1>
              <p className="mt-2 text-gray-600">
                {isEditMode
                  ? "Update payroll information"
                  : "Create a new payroll record"}
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white shadow rounded-lg">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Employee Information */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <UserIcon className="h-5 w-5 mr-2" />
                Employee Information
              </h3>
            </div>
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Employee *
                  </label>
                  <select
                    name="employeeId"
                    value={formData.employeeId}
                    onChange={handleInputChange}
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select Employee</option>
                    {employees.map((employee) => (
                      <option key={employee.id} value={employee.id}>
                        {employee.firstName} {employee.lastName} -{" "}
                        {employee.position}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Pay Period *
                  </label>
                  <Input
                    type="month"
                    name="payrollPeriod"
                    value={formData.payrollPeriod}
                    onChange={handleInputChange}
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    Select the month and year for this payroll period
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Pay Date *
                  </label>
                  <Input
                    type="date"
                    name="payDate"
                    value={formData.payDate}
                    onChange={handleInputChange}
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    Date when payment should be made
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Payment Method *
                  </label>
                  <select
                    name="paymentMethod"
                    value={formData.paymentMethod}
                    onChange={handleInputChange}
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="check">Check</option>
                    <option value="cash">Cash</option>
                    <option value="mobile_money">Mobile Money</option>
                  </select>
                </div>
              </div>
              <div className="mt-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Bank Account Details
                  </label>
                  <Input
                    type="text"
                    name="bankAccount"
                    value={formData.bankAccount}
                    onChange={handleInputChange}
                    placeholder="Enter bank account details..."
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    Bank account number or payment details
                  </p>
                </div>
              </div>
            </div>

            {/* Salary Information */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <CurrencyDollarIcon className="h-5 w-5 mr-2" />
                Salary Information
              </h3>
            </div>
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Base Salary *
                  </label>
                  <Input
                    type="number"
                    name="baseSalary"
                    value={formData.baseSalary}
                    onChange={handleInputChange}
                    required
                    step="0.01"
                    min="0"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Working Days *
                  </label>
                  <Input
                    type="number"
                    name="workingDays"
                    value={formData.workingDays}
                    onChange={handleInputChange}
                    required
                    min="1"
                    max="31"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    Total working days in the period
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Actual Working Days *
                  </label>
                  <Input
                    type="number"
                    name="actualWorkingDays"
                    value={formData.actualWorkingDays}
                    onChange={handleInputChange}
                    required
                    min="0"
                    max="31"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    Days actually worked by employee
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Hours Worked
                  </label>
                  <Input
                    type="number"
                    name="hoursWorked"
                    value={formData.hoursWorked}
                    onChange={handleInputChange}
                    step="0.5"
                    min="0"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Overtime Hours
                  </label>
                  <Input
                    type="number"
                    name="overtimeHours"
                    value={formData.overtimeHours}
                    onChange={handleInputChange}
                    step="0.5"
                    min="0"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Overtime Rate
                  </label>
                  <Input
                    type="number"
                    name="overtimeRate"
                    value={formData.overtimeRate}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Allowances */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <CurrencyDollarIcon className="h-5 w-5 mr-2" />
                Allowances
              </h3>
            </div>
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    House Rent Allowance
                  </label>
                  <Input
                    type="number"
                    name="houseRentAllowance"
                    value={formData.houseRentAllowance}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Transport Allowance
                  </label>
                  <Input
                    type="number"
                    name="transportAllowance"
                    value={formData.transportAllowance}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Meal Allowance
                  </label>
                  <Input
                    type="number"
                    name="mealAllowance"
                    value={formData.mealAllowance}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Other Allowances
                  </label>
                  <Input
                    type="number"
                    name="otherAllowances"
                    value={formData.otherAllowances}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Additional Earnings */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <CurrencyDollarIcon className="h-5 w-5 mr-2" />
                Additional Earnings
              </h3>
            </div>
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Bonus
                  </label>
                  <Input
                    type="number"
                    name="bonus"
                    value={formData.bonus}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Performance Incentives
                  </label>
                  <Input
                    type="number"
                    name="incentives"
                    value={formData.incentives}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Deductions */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <CurrencyDollarIcon className="h-5 w-5 mr-2" />
                Deductions
              </h3>
            </div>
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Tax Deduction
                  </label>
                  <Input
                    type="number"
                    name="taxDeduction"
                    value={formData.taxDeduction}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Pension Contribution
                  </label>
                  <Input
                    type="number"
                    name="pensionContribution"
                    value={formData.pensionContribution}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Insurance Deduction
                  </label>
                  <Input
                    type="number"
                    name="insuranceDeduction"
                    value={formData.insuranceDeduction}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Loan Deduction
                  </label>
                  <Input
                    type="number"
                    name="loanDeduction"
                    value={formData.loanDeduction}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Advance Deduction
                  </label>
                  <Input
                    type="number"
                    name="advanceDeduction"
                    value={formData.advanceDeduction}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Other Deductions
                  </label>
                  <Input
                    type="number"
                    name="otherDeductions"
                    value={formData.otherDeductions}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Leave Deductions */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <CurrencyDollarIcon className="h-5 w-5 mr-2" />
                Leave Deductions
              </h3>
            </div>
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Leave Without Pay (Days)
                  </label>
                  <Input
                    type="number"
                    name="leaveWithoutPay"
                    value={formData.leaveWithoutPay}
                    onChange={handleInputChange}
                    step="0.5"
                    min="0"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Leave Deduction Amount
                  </label>
                  <Input
                    type="number"
                    name="leaveDeduction"
                    value={formData.leaveDeduction}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Calculated Totals */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <CurrencyDollarIcon className="h-5 w-5 mr-2" />
                Calculated Totals
              </h3>
            </div>
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Gross Pay (Calculated)
                  </label>
                  <Input
                    type="text"
                    value={calculateGrossPay().toFixed(2)}
                    readOnly
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-50 text-gray-900 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Total Deductions (Calculated)
                  </label>
                  <Input
                    type="text"
                    value={calculateTotalDeductions().toFixed(2)}
                    readOnly
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-50 text-gray-900 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Net Pay (Calculated)
                  </label>
                  <Input
                    type="text"
                    value={calculateNetPay()}
                    readOnly
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-50 text-gray-900 font-medium"
                  />
                </div>
              </div>
            </div>

            {/* Payment Information */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <CurrencyDollarIcon className="h-5 w-5 mr-2" />
                Payment Information
              </h3>
            </div>
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Payment Reference
                  </label>
                  <Input
                    type="text"
                    name="paymentReference"
                    value={formData.paymentReference}
                    onChange={handleInputChange}
                    placeholder="Payment reference number..."
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Actual Payment Date
                  </label>
                  <Input
                    type="date"
                    name="paymentDate"
                    value={formData.paymentDate}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="draft">Draft</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="paid">Paid</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700">
                  Payment Notes
                </label>
                <TextArea
                  name="paymentNotes"
                  value={formData.paymentNotes}
                  onChange={handleInputChange}
                  rows={3}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Payment-related notes..."
                />
              </div>
            </div>

            {/* Approval Information */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <DocumentTextIcon className="h-5 w-5 mr-2" />
                Approval Information
              </h3>
            </div>
            <div className="px-6 py-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Approval Notes
                </label>
                <TextArea
                  name="approvalNotes"
                  value={formData.approvalNotes}
                  onChange={handleInputChange}
                  rows={3}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Notes from approver..."
                />
              </div>
            </div>

            {/* Additional Information */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <DocumentTextIcon className="h-5 w-5 mr-2" />
                Additional Information
              </h3>
            </div>
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Remarks
                  </label>
                  <TextArea
                    name="remarks"
                    value={formData.remarks}
                    onChange={handleInputChange}
                    rows={3}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Additional remarks about the payroll record..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Notes
                  </label>
                  <TextArea
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows={4}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Any additional notes about the payroll record..."
                  />
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg">
              <div className="flex justify-end space-x-3">
                <Link
                  to="/personnel/payroll"
                  className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <LoadingSpinner size="sm" />
                  ) : isEditMode ? (
                    "Update Payroll"
                  ) : (
                    "Create Payroll"
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PayrollForm;
