import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import {
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  CurrencyDollarIcon,
  UserIcon,
  CalendarIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";
import { payrollAPI } from "../../../api/payroll";
import { LoadingSpinner, ConfirmDialog , Input, TextArea } from "../../../components/shared";

const PayrollDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [payroll, setPayroll] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState({
    show: false,
    payroll: null,
  });

  useEffect(() => {
    fetchPayroll();
  }, [id]);

  const fetchPayroll = async () => {
    try {
      setLoading(true);
      const response = await payrollAPI.getPayroll(id);
      console.log(response.data);
      setPayroll(response.data.payroll);
    } catch (error) {
      toast.error("Failed to fetch payroll details");
      console.error("Error fetching payroll:", error);
      navigate("/personnel/payroll");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteDialog.payroll) return;

    try {
      await payrollAPI.deletePayroll(deleteDialog.payroll.id);
      toast.success("Payroll record deleted successfully");
      navigate("/personnel/payroll");
    } catch (error) {
      toast.error("Failed to delete payroll record");
      console.error("Error deleting payroll:", error);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      approved: {
        color: "bg-green-100 text-green-800",
        label: "Approved",
        icon: CheckCircleIcon,
      },
      pending: {
        color: "bg-yellow-100 text-yellow-800",
        label: "Pending",
        icon: ClockIcon,
      },
      rejected: {
        color: "bg-red-100 text-red-800",
        label: "Rejected",
        icon: XCircleIcon,
      },
    };
    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}
      >
        <Icon className="h-4 w-4 mr-1" />
        {config.label}
      </span>
    );
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount || 0);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  if (!payroll) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900">
          Payroll record not found
        </h3>
        <p className="mt-2 text-sm text-gray-500">
          The payroll record you're looking for doesn't exist.
        </p>
        <Link
          to="/personnel/payroll"
          className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-2" />
          Back to Payroll
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Link
                to="/personnel/payroll"
                className="mr-4 p-2 text-gray-400 hover:text-gray-600"
              >
                <ArrowLeftIcon className="h-5 w-5" />
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Payroll Record
                </h1>
                <p className="mt-2 text-gray-600">
                  {payroll.employee?.firstName} {payroll.employee?.lastName} -{" "}
                  {payroll.payrollPeriod}
                </p>
              </div>
            </div>
            <div className="flex space-x-3">
              <Link
                to={`/personnel/payroll/${payroll.id}/edit`}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <PencilIcon className="h-4 w-4 mr-2" />
                Edit
              </Link>
              <button
                onClick={() => setDeleteDialog({ show: true, payroll })}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                <TrashIcon className="h-4 w-4 mr-2" />
                Delete
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Employee Information */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <UserIcon className="h-5 w-5 mr-2" />
                  Employee Information
                </h3>
              </div>
              <div className="px-6 py-4">
                <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Employee Name
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {payroll.employee?.firstName} {payroll.employee?.lastName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Employee ID
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {payroll.employee?.employeeId || "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Department
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {payroll.employee?.department?.name || "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Position
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {payroll.employee?.position || "N/A"}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Payroll Period & Status */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <CalendarIcon className="h-5 w-5 mr-2" />
                  Payroll Period & Status
                </h3>
              </div>
              <div className="px-6 py-4">
                <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Pay Period
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {payroll.payrollPeriod || "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Pay Date
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {payroll.payDate ? new Date(payroll.payDate).toLocaleDateString() : "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Status
                    </dt>
                    <dd className="mt-1">{getStatusBadge(payroll.status)}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Payment Method
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {payroll.paymentMethod ? payroll.paymentMethod.replace('_', ' ').toUpperCase() : "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Bank Account
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {payroll.bankAccount || "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Working Days
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {payroll.workingDays || "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Actual Working Days
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {payroll.actualWorkingDays || "N/A"}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Salary Information */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <CurrencyDollarIcon className="h-5 w-5 mr-2" />
                  Salary Information
                </h3>
              </div>
              <div className="px-6 py-4">
                <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Base Salary
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {formatCurrency(payroll.baseSalary)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Overtime Hours
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {payroll.overtimeHours || "0"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Overtime Rate
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {formatCurrency(payroll.overtimeRate)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Overtime Pay
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {formatCurrency(payroll.overtimePay)}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Allowances */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <CurrencyDollarIcon className="h-5 w-5 mr-2" />
                  Allowances
                </h3>
              </div>
              <div className="px-6 py-4">
                <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      House Rent Allowance
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {formatCurrency(payroll.houseRentAllowance)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Transport Allowance
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {formatCurrency(payroll.transportAllowance)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Meal Allowance
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {formatCurrency(payroll.mealAllowance)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Other Allowances
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {formatCurrency(payroll.otherAllowances)}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Additional Earnings */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <CurrencyDollarIcon className="h-5 w-5 mr-2" />
                  Additional Earnings
                </h3>
              </div>
              <div className="px-6 py-4">
                <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Bonus
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {formatCurrency(payroll.bonus)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Performance Incentives
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {formatCurrency(payroll.incentives)}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Deductions */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <CurrencyDollarIcon className="h-5 w-5 mr-2" />
                  Deductions
                </h3>
              </div>
              <div className="px-6 py-4">
                <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Tax Deduction
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {formatCurrency(payroll.taxDeduction)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Pension Contribution
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {formatCurrency(payroll.pensionContribution)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Insurance Deduction
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {formatCurrency(payroll.insuranceDeduction)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Loan Deduction
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {formatCurrency(payroll.loanDeduction)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Advance Deduction
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {formatCurrency(payroll.advanceDeduction)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Other Deductions
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {formatCurrency(payroll.otherDeductions)}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Leave Deductions */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <CurrencyDollarIcon className="h-5 w-5 mr-2" />
                  Leave Deductions
                </h3>
              </div>
              <div className="px-6 py-4">
                <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Leave Without Pay (Days)
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {payroll.leaveWithoutPay || "0"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Leave Deduction Amount
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {formatCurrency(payroll.leaveDeduction)}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Calculated Totals */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <CurrencyDollarIcon className="h-5 w-5 mr-2" />
                  Calculated Totals
                </h3>
              </div>
              <div className="px-6 py-4">
                <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-3">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Gross Pay
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {formatCurrency(payroll.grossPay)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Total Deductions
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {formatCurrency(payroll.totalDeductions)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Net Pay
                    </dt>
                    <dd className="mt-1 text-lg font-semibold text-gray-900">
                      {formatCurrency(payroll.netPay)}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Payment Information */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <CurrencyDollarIcon className="h-5 w-5 mr-2" />
                  Payment Information
                </h3>
              </div>
              <div className="px-6 py-4">
                <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Payment Reference
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {payroll.paymentReference || "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Actual Payment Date
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {payroll.paymentDate ? new Date(payroll.paymentDate).toLocaleDateString() : "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Payment Notes
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {payroll.paymentNotes || "N/A"}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Approval Information */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <CheckCircleIcon className="h-5 w-5 mr-2" />
                  Approval Information
                </h3>
              </div>
              <div className="px-6 py-4">
                <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Approved By
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {payroll.approvedByUser ? 
                        `${payroll.approvedByUser.firstName} ${payroll.approvedByUser.lastName}` : 
                        "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Approved At
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {payroll.approvedAt ? new Date(payroll.approvedAt).toLocaleString() : "N/A"}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-sm font-medium text-gray-500">
                      Approval Notes
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {payroll.approvalNotes || "No approval notes available"}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Additional Information */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <DocumentTextIcon className="h-5 w-5 mr-2" />
                  Additional Information
                </h3>
              </div>
              <div className="px-6 py-4">
                <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Created By
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {payroll.createdByUser ? 
                        `${payroll.createdByUser.firstName} ${payroll.createdByUser.lastName}` : 
                        "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Created At
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {payroll.createdAt ? new Date(payroll.createdAt).toLocaleString() : "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Last Updated
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {payroll.updatedAt ? new Date(payroll.updatedAt).toLocaleString() : "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Remarks
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {payroll.remarks || "No remarks available"}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-sm font-medium text-gray-500">
                      Notes
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {payroll.notes || "No notes available"}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Payroll Summary */}
            <div className="bg-white shadow rounded-lg p-6">
              <div className="flex flex-col items-center">
                <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
                  <CurrencyDollarIcon className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-900">
                  {payroll.payrollPeriod}
                </h3>
                <p className="text-sm text-gray-500">
                  {payroll.employee?.firstName} {payroll.employee?.lastName}
                </p>
                <div className="mt-2">{getStatusBadge(payroll.status)}</div>
              </div>
            </div>

            {/* Pay Summary */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">
                  Pay Summary
                </h3>
              </div>
              <div className="px-6 py-4 space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Gross Pay</span>
                  <span className="text-sm font-medium text-gray-900">
                    {formatCurrency(payroll.grossPay)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">
                    Total Deductions
                  </span>
                  <span className="text-sm font-medium text-gray-900">
                    {formatCurrency(
                      (payroll.taxDeduction || 0) +
                        (payroll.pensionContribution || 0) +
                        (payroll.insuranceDeduction || 0) +
                        (payroll.loanDeduction || 0) +
                        (payroll.advanceDeduction || 0) +
                        (payroll.otherDeductions || 0) +
                        (payroll.leaveDeduction || 0)
                    )}
                  </span>
                </div>
                <div className="border-t border-gray-200 pt-2">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-700">
                      Net Pay
                    </span>
                    <span className="text-sm font-medium text-gray-900">
                      {formatCurrency(payroll.netPay)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">
                  Quick Actions
                </h3>
              </div>
              <div className="px-6 py-4 space-y-3">
                <Link
                  to={`/personnel/employees/${payroll.employeeId}`}
                  className="flex items-center p-3 text-sm text-gray-700 hover:bg-gray-50 rounded-md"
                >
                  <UserIcon className="h-4 w-4 mr-3" />
                  View Employee Profile
                </Link>
                <Link
                  to={`/personnel/payroll?employee=${payroll.employeeId}`}
                  className="flex items-center p-3 text-sm text-gray-700 hover:bg-gray-50 rounded-md"
                >
                  <CurrencyDollarIcon className="h-4 w-4 mr-3" />
                  View Employee Payroll History
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteDialog.show}
        onClose={() => setDeleteDialog({ show: false, payroll: null })}
        onConfirm={handleDelete}
        title="Delete Payroll Record"
        message={`Are you sure you want to delete this payroll record for ${deleteDialog.payroll?.employee?.firstName} ${deleteDialog.payroll?.employee?.lastName}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        confirmButtonClass="bg-red-600 hover:bg-red-700"
      />
    </div>
  );
};

export default PayrollDetail;
