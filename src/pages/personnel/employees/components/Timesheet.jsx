import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  ClockIcon,
  CalendarIcon,
  DocumentTextIcon,
  UserIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  PlusIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";
import { LoadingSpinner, ConfirmDialog, Input } from "../../../../components/shared";
import { leaveAPI } from "../../../../api/leave";
import { payrollAPI } from "../../../../api/payroll";
import { attendanceAPI } from "../../../../api/attendance";
import { performanceAPI } from "../../../../api/performance";
import { travelRequestAPI } from "../../../../api/travelRequest";
import { advanceSalaryRequestAPI } from "../../../../api/advanceSalaryRequest";
import { overtimeRequestAPI } from "../../../../api/overtimeRequest";
import { rewardAPI } from "../../../../api/rewards";
import { projectAPI } from "../../../../api/project";
import rosterAPI from "../../../../api/roster";

const Timesheet = () => {
  const { id: employeeId } = useParams();
  const [activeTab, setActiveTab] = useState("leave");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({
    leaveRequests: [],
    travelRequests: [],
    advanceRequests: [],
    overtimeRequests: [],
    awards: [],
    projects: [],
    payslips: [],
    attendance: [],
    performance: [],
    roster: []
  });

  const tabs = [
    { id: "leave", name: "Leave Requests", icon: CalendarIcon },
    { id: "roster", name: "Leave Roster", icon: CalendarIcon },
    { id: "travel", name: "Travel Requests", icon: DocumentTextIcon },
    { id: "advance", name: "Advance Salary", icon: DocumentTextIcon },
    { id: "overtime", name: "Overtime Requests", icon: ClockIcon },
    { id: "awards", name: "Awards", icon: UserIcon },
    { id: "projects", name: "Projects & Tasks", icon: DocumentTextIcon },
    { id: "payslips", name: "Payslip History", icon: DocumentTextIcon },
    { id: "attendance", name: "Attendance", icon: ClockIcon },
    { id: "performance", name: "Performance", icon: UserIcon },
  ];

  useEffect(() => {
    fetchData();
  }, [employeeId, activeTab]);

  const fetchData = async () => {
    if (!employeeId) return;
    
    setLoading(true);
    try {
      switch (activeTab) {
        case "leave":
          const leaveResponse = await leaveAPI.getAllLeaves({ employeeId });
          setData(prev => ({ ...prev, leaveRequests: leaveResponse?.data?.leaves || [] }));
          break;
        case "roster":
          const currentYear = new Date().getFullYear();
          const rosterResponse = await rosterAPI.getEmployeeRosterByAdmin(employeeId, currentYear);
          setData(prev => ({ ...prev, roster: rosterResponse.data?.roster || [] }));
          break;
        case "travel":
          const travelResponse = await travelRequestAPI.getTravelRequestsByEmployee(employeeId);
          const travelData = travelResponse?.data?.data?.travelRequests || 
                            travelResponse?.data?.travelRequests || 
                            travelResponse?.data || 
                            [];
          setData(prev => ({ ...prev, travelRequests: Array.isArray(travelData) ? travelData : [] }));
          break;
        case "advance":
          const advanceResponse = await advanceSalaryRequestAPI.getAdvanceSalaryRequestsByEmployee(employeeId);
          const advanceData = advanceResponse?.data?.data?.advanceRequests || 
                             advanceResponse?.data?.advanceRequests || 
                             advanceResponse?.data || 
                             [];
          setData(prev => ({ ...prev, advanceRequests: Array.isArray(advanceData) ? advanceData : [] }));
          break;
        case "overtime":
          const overtimeResponse = await overtimeRequestAPI.getOvertimeRequestsByEmployee(employeeId);
          const overtimeData = overtimeResponse?.data?.data?.overtimeRequests || 
                              overtimeResponse?.data?.overtimeRequests || 
                              overtimeResponse?.data || 
                              [];
          setData(prev => ({ ...prev, overtimeRequests: Array.isArray(overtimeData) ? overtimeData : [] }));
          break;
        case "awards":
          const awardResponse = await rewardAPI.getRewardsByEmployee(employeeId);
          const awardData = awardResponse?.data?.data?.rewards || 
                           awardResponse?.data?.rewards || 
                           awardResponse?.data || 
                           [];
          setData(prev => ({ ...prev, awards: Array.isArray(awardData) ? awardData : [] }));
          break;
        case "projects":
          const projectResponse = await projectAPI.getProjectsByEmployee(employeeId);
          const projectData = projectResponse?.data?.data?.projects || 
                             projectResponse?.data?.projects || 
                             projectResponse?.data || 
                             [];
          setData(prev => ({ ...prev, projects: Array.isArray(projectData) ? projectData : [] }));
          break;
        case "payslips":
          const payslipResponse = await payrollAPI.getAllPayrolls({ employeeId });
          setData(prev => ({ ...prev, payslips: payslipResponse.data?.payrolls || [] }));
          break;
        case "attendance":
          const attendanceResponse = await attendanceAPI.getAllAttendances({ employeeId });
          const attendanceData = attendanceResponse?.data?.data?.attendanceRecords || 
                                attendanceResponse?.data?.attendanceRecords || 
                                attendanceResponse?.data?.attendance || 
                                attendanceResponse?.data || 
                                [];
          setData(prev => ({ ...prev, attendance: Array.isArray(attendanceData) ? attendanceData : [] }));
          break;
        case "performance":
          const performanceResponse = await performanceAPI.getAllPerformances({ employeeId });
          setData(prev => ({ ...prev, performance: performanceResponse.data?.performances || [] }));
          break;
        default:
          break;
      }
    } catch (error) {
      console.error(`Error fetching ${activeTab} data:`, error);
      toast.error(`Failed to fetch ${activeTab} data`);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: "bg-yellow-100 text-yellow-800", icon: ExclamationTriangleIcon },
      approved: { color: "bg-green-100 text-green-800", icon: CheckCircleIcon },
      rejected: { color: "bg-red-100 text-red-800", icon: XCircleIcon },
      cancelled: { color: "bg-gray-100 text-gray-800", icon: XCircleIcon },
      active: { color: "bg-blue-100 text-blue-800", icon: CheckCircleIcon },
      inactive: { color: "bg-gray-100 text-gray-800", icon: XCircleIcon },
      completed: { color: "bg-green-100 text-green-800", icon: CheckCircleIcon },
      in_progress: { color: "bg-blue-100 text-blue-800", icon: ExclamationTriangleIcon },
      not_started: { color: "bg-gray-100 text-gray-800", icon: ExclamationTriangleIcon },
      on_hold: { color: "bg-yellow-100 text-yellow-800", icon: ExclamationTriangleIcon },
      // Attendance specific statuses
      present: { color: "bg-green-100 text-green-800", icon: CheckCircleIcon },
      absent: { color: "bg-red-100 text-red-800", icon: XCircleIcon },
      late: { color: "bg-orange-100 text-orange-800", icon: ExclamationTriangleIcon },
      early_departure: { color: "bg-purple-100 text-purple-800", icon: ExclamationTriangleIcon },
      half_day: { color: "bg-blue-100 text-blue-800", icon: ClockIcon },
      overtime: { color: "bg-indigo-100 text-indigo-800", icon: ClockIcon },
      leave: { color: "bg-pink-100 text-pink-800", icon: UserIcon },
      holiday: { color: "bg-cyan-100 text-cyan-800", icon: CalendarIcon },
      weekend: { color: "bg-gray-100 text-gray-800", icon: CalendarIcon },
      on_break: { color: "bg-yellow-100 text-yellow-800", icon: ClockIcon },
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        <Icon className="h-3 w-3 mr-1" />
        {status.replace('_', ' ').toUpperCase()}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString();
  };

  const formatCurrency = (amount) => {
    if (!amount) return "-";
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };


  const renderLeaveRequestsTable = () => (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Start Date</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">End Date</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Duration</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {(Array.isArray(data.leaveRequests) ? data.leaveRequests : []).map((request) => (
            <tr key={request.id}>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {request.leaveType?.name || request.leaveTypeId}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {formatDate(request.startDate)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {formatDate(request.endDate)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {request.duration} days
              </td>
              <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                {request.reason}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                {getStatusBadge(request.status)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button className="text-indigo-600 hover:text-indigo-900">
                  <EyeIcon className="h-4 w-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderPayslipsTable = () => (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Period</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pay Date</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Basic Salary</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Allowances</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Deductions</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Net Pay</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {(Array.isArray(data.payslips) ? data.payslips : []).map((payslip) => (
            <tr key={payslip.id}>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {payslip.payrollPeriod}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {formatDate(payslip.payDate)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {formatCurrency(payslip.basicSalary)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {formatCurrency(payslip.houseRentAllowance)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {formatCurrency(payslip.otherDeductions)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {formatCurrency(payslip.netPay)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                {getStatusBadge(payslip.status)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button className="text-indigo-600 hover:text-indigo-900 mr-3">
                  <EyeIcon className="h-4 w-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderAttendanceTable = () => (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Clock In</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Clock Out</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Working Hours</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {(Array.isArray(data.attendance) ? data.attendance : []).map((record) => (
            <tr key={record.id}>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {formatDate(record.workDate || record.date)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {record.clockIn ? new Date(record.clockIn).toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true
                }) : "-"}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {record.clockOut ? new Date(record.clockOut).toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true
                }) : "-"}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {record.totalHours || record.actualHours || "-"}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                {getStatusBadge(record.status)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button className="text-indigo-600 hover:text-indigo-900 mr-3">
                  <EyeIcon className="h-4 w-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderPerformanceTable = () => (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Review Period</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Review Type</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rating</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reviewer</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {(Array.isArray(data.performance) ? data.performance : []).map((review) => (
            <tr key={review.id}>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {review.reviewPeriod}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {review.reviewType}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {review.overallRating}/5
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {review.reviewer?.firstName} {review.reviewer?.lastName}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                {getStatusBadge(review.status)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button className="text-indigo-600 hover:text-indigo-900 mr-3">
                  <EyeIcon className="h-4 w-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderTravelRequestsTable = () => (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Request Type</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Destination</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dates</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Purpose</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estimated Cost</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {(Array.isArray(data.travelRequests) ? data.travelRequests : []).map((request) => (
            <tr key={request.id}>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {request.requestType?.replace('_', ' ').toUpperCase()}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {request.destination}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {formatDate(request.startDate)} - {formatDate(request.endDate)}
              </td>
              <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                {request.purpose}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {formatCurrency(request.estimatedCost)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                {getStatusBadge(request.status)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button className="text-indigo-600 hover:text-indigo-900">
                  <EyeIcon className="h-4 w-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderAdvanceRequestsTable = () => (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Repayment Plan</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Installments</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {(Array.isArray(data.advanceRequests) ? data.advanceRequests : []).map((request) => (
            <tr key={request.id}>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {formatCurrency(request.amount)}
              </td>
              <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                {request.reason}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {request.repaymentPlan}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {request.numberOfInstallments} x {formatCurrency(request.installmentAmount)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                {getStatusBadge(request.status)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button className="text-indigo-600 hover:text-indigo-900">
                  <EyeIcon className="h-4 w-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderOvertimeRequestsTable = () => (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hours</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Project</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {(Array.isArray(data.overtimeRequests) ? data.overtimeRequests : []).map((request) => (
            <tr key={request.id}>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {formatDate(request.date)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {request.startTime} - {request.endTime}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {request.hours} hours
              </td>
              <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                {request.reason}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {request.project || '-'}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                {getStatusBadge(request.status)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button className="text-indigo-600 hover:text-indigo-900">
                  <EyeIcon className="h-4 w-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderAwardsTable = () => (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Value</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Valid From</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Valid Until</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {(Array.isArray(data.awards) ? data.awards : []).map((reward) => (
            <tr key={reward.id}>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  reward.category === 'recognition' ? 'bg-blue-100 text-blue-800' :
                  reward.category === 'performance' ? 'bg-green-100 text-green-800' :
                  reward.category === 'milestone' ? 'bg-purple-100 text-purple-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {reward.category?.toUpperCase()}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {reward.type?.replace('_', ' ').toUpperCase()}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {reward.title}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {reward.value ? formatCurrency(reward.value) : '-'}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {formatDate(reward.validFrom)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {formatDate(reward.validUntil)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                {getStatusBadge(reward.isActive ? 'active' : 'inactive')}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button className="text-indigo-600 hover:text-indigo-900">
                  <EyeIcon className="h-4 w-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderProjectsTable = () => (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Project Type</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dates</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Progress</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {(Array.isArray(data.projects) ? data.projects : []).map((project) => (
            <tr key={project.id}>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {project.projectType?.replace('_', ' ').toUpperCase()}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {project.title}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {formatDate(project.startDate)} - {formatDate(project.endDate)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  project.priority === 'high' ? 'bg-red-100 text-red-800' :
                  project.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {project.priority?.toUpperCase()}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <div className="flex items-center">
                  <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${project.progress || 0}%` }}
                    ></div>
                  </div>
                  <span>{project.progress || 0}%</span>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                {getStatusBadge(project.status)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderRosterTable = () => {
    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];

    return (
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Leave Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Month</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Planned Days</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actual Days</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Remaining</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notes</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {(Array.isArray(data.roster) ? data.roster : []).map((entry) => (
              <tr key={`${entry.leaveTypeId}-${entry.month}`}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {entry.leaveType?.name || `Leave Type ${entry.leaveTypeId}`}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {monthNames[entry.month - 1] || `Month ${entry.month}`}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {entry.plannedDays} days
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {entry.actualDays} days
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <span className={`font-medium ${
                    entry.plannedDays - entry.actualDays < 0 ? 'text-red-600' : 'text-green-600'
                  }`}>
                    {entry.plannedDays - entry.actualDays} days
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getStatusBadge(entry.status)}
                </td>
                <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                  {entry.notes || "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderEmptyState = () => (
    <div className="text-center py-12">
      <div className="mx-auto h-12 w-12 text-gray-400">
        {(() => {
          const Icon = tabs.find(tab => tab.id === activeTab)?.icon || ClockIcon;
          return <Icon className="h-12 w-12" />;
        })()}
      </div>
      <h3 className="mt-2 text-sm font-medium text-gray-900">No {activeTab.replace('_', ' ')} data available</h3>
      <p className="mt-1 text-sm text-gray-500">
        {activeTab.replace('_', ' ')} data will appear here when available.
      </p>
    </div>
  );

  const renderTableContent = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center py-12">
          <LoadingSpinner />
        </div>
      );
    }

    const currentData = data[`${activeTab}Requests`] || data[activeTab] || [];
    const safeCurrentData = Array.isArray(currentData) ? currentData : [];
    
    if (safeCurrentData.length === 0) {
      return renderEmptyState();
    }

    switch (activeTab) {
      case "leave":
        return renderLeaveRequestsTable();
      case "roster":
        return renderRosterTable();
      case "travel":
        return renderTravelRequestsTable();
      case "advance":
        return renderAdvanceRequestsTable();
      case "overtime":
        return renderOvertimeRequestsTable();
      case "awards":
        return renderAwardsTable();
      case "projects":
        return renderProjectsTable();
      case "payslips":
        return renderPayslipsTable();
      case "attendance":
        return renderAttendanceTable();
      case "performance":
        return renderPerformanceTable();
      default:
        return renderEmptyState();
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">
              Timesheet Agenda
            </h3>
            <div className="flex items-center space-x-3">
              <button className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                <FunnelIcon className="h-4 w-4 mr-2" />
                Filter
              </button>
              <button className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                <MagnifyingGlassIcon className="h-4 w-4 mr-2" />
                Search
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6" aria-label="Tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? "border-indigo-500 text-indigo-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  <Icon className="h-4 w-4 inline mr-2" />
                  {tab.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="p-6">
          {renderTableContent()}
        </div>
      </div>
    </div>
  );
};

export default Timesheet;
