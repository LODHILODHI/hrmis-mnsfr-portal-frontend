import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
  ClockIcon,
  CalendarIcon,
  AcademicCapIcon,
  ClipboardDocumentListIcon,
  ChartBarIcon,
  CurrencyDollarIcon,
  UserIcon,
  ShieldCheckIcon,
  MapPinIcon,
  HeartIcon,
  MegaphoneIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  InformationCircleIcon,
  BellIcon,
  ArrowRightIcon,
} from "@heroicons/react/24/outline";
import { fetchDashboardData, fetchEmployeeProfile } from "../../store/slices/employeeSlice";
import { toast } from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { Input } from "../../components/shared";
import { employeeSelfServiceAPI } from "../../api/employeeSelfService";
const EmployeeDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const { dashboard, profile } = useSelector((state) => state.employee);
  const { isFirstTime } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [announcements, setAnnouncements] = useState([]);
  const [employeeStatus, setEmployeeStatus] = useState({
    status: 'active',
    lastCheckIn: null,
    currentShift: null,
    onLeave: false,
    leaveDetails: null
  });

  // Debug logging
  console.log("EmployeeDashboard: Component rendered", { 
    user, 
    currentTime: new Date(),
    dashboard,
    profile 
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    // Fetch employee data on component mount
    if (!dashboard.data) {
      console.log("Fetching dashboard data...");
      dispatch(fetchDashboardData());
    }
    if (!profile) {
      console.log("Fetching employee profile...");
      dispatch(fetchEmployeeProfile());
    }

    // Fetch announcements and employee status
    fetchAnnouncements();
    fetchEmployeeStatus();

    return () => clearInterval(timer);
  }, [dispatch, dashboard.data, profile]);

  const fetchAnnouncements = async () => {
    try {
      const data = await employeeSelfServiceAPI.getMyAnnouncements();
      if (data.status === 'success') {
        setAnnouncements(data.data?.announcements || data.data || []);
      } else {
        console.error('Error in announcements response:', data.message);
        setAnnouncements([]);
      }
    } catch (error) {
      console.error('Error fetching announcements:', error);
      setAnnouncements([]);
    }
  };

  const fetchEmployeeStatus = async () => {
    try {
      const data = await employeeSelfServiceAPI.getMyStatus();
      if (data.status === 'success') {
        setEmployeeStatus(data.data || {});
      } else {
        console.error('Error in employee status response:', data.message);
        // Set default status if API fails
        setEmployeeStatus({
          status: 'active',
          lastCheckIn: null,
          currentShift: null,
          onLeave: false,
          leaveDetails: null
        });
      }
    } catch (error) {
      console.error('Error fetching employee status:', error);
      // Set default status if API fails
      setEmployeeStatus({
        status: 'active',
        lastCheckIn: null,
        currentShift: null,
        onLeave: false,
        leaveDetails: null
      });
    }
  };

  // Show loading state while fetching data
  if (dashboard.loading || !dashboard.data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
        <p className="mt-4 text-gray-600">
          Loading employee dashboard... 
          {dashboard.loading && " (API call in progress)"}
          {!dashboard.data && !dashboard.loading && " (No data available)"}
        </p>
        {dashboard.error && (
          <div className="mt-4 text-red-600">
            Error: {dashboard.error}
          </div>
        )}
      </div>
    );
  }

  // Show error state if there's an error
  if (dashboard.error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">Error loading dashboard</div>
          <div className="text-gray-600 mb-4">{dashboard.error}</div>
          <button 
            onClick={() => dispatch(fetchDashboardData())}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Show empty state if no data
  if (!dashboard.data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-500 text-xl mb-4">No dashboard data available</div>
          <button 
            onClick={() => dispatch(fetchDashboardData())}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Load Dashboard
          </button>
        </div>
      </div>
    );
  }

  const widgets = [
    {
      title: "Attendance",
      description: "Check-in / Check-out and view history",
      icon: ClockIcon,
      href: "/employee/attendance",
      color: "bg-blue-500",
      status: "active"
    },
    {
      title: "My Shifts",
      description: "View current and upcoming shifts",
      icon: ClockIcon,
      href: "/employee/shifts",
      color: "bg-green-500",
      status: "active"
    },
    {
      title: "Leave Management",
      description: "Apply for leaves and view balance",
      icon: CalendarIcon,
      href: "/employee/leaves",
      color: "bg-purple-500",
      status: "active"
    },
    {
      title: "Travel Requests",
      description: "Submit and track travel requests",
      icon: MapPinIcon,
      href: "/employee/travel-requests",
      color: "bg-cyan-500",
      status: "active"
    },
    {
      title: "Advance Salary",
      description: "Request advance salary payments",
      icon: CurrencyDollarIcon,
      href: "/employee/advance-salary",
      color: "bg-orange-500",
      status: "active"
    },
    {
      title: "Overtime Requests",
      description: "Submit and track overtime requests",
      icon: ClockIcon,
      href: "/employee/overtime-requests",
      color: "bg-teal-500",
      status: "active"
    },
    {
      title: "My Trainings",
      description: "View assigned and completed trainings",
      icon: AcademicCapIcon,
      href: "/employee/trainings",
      color: "bg-indigo-500",
      status: "active"
    },
    {
      title: "Tasks & KPIs",
      description: "View assigned tasks and performance goals",
      icon: ClipboardDocumentListIcon,
      href: "/employee/tasks",
      color: "bg-yellow-500",
      status: "active"
    },
    {
      title: "My Projects",
      description: "View assigned projects and tasks",
      icon: ClipboardDocumentListIcon,
      href: "/employee/projects",
      color: "bg-violet-500",
      status: "active"
    },
    {
      title: "Awards",
      description: "View awards and recognition",
      icon: HeartIcon,
      href: "/employee/awards",
      color: "bg-rose-500",
      status: "active"
    },
    {
      title: "Performance",
      description: "View performance reviews and goals",
      icon: ChartBarIcon,
      href: "/employee/performance",
      color: "bg-pink-500",
      status: "active"
    },
    {
      title: "Payslips",
      description: "View salary details and payslips",
      icon: CurrencyDollarIcon,
      href: "/employee/payslips",
      color: "bg-emerald-500",
      status: "active"
    },
    {
      title: "My Profile",
      description: "Update personal information",
      icon: UserIcon,
      href: "/employee/profile",
      color: "bg-gray-500",
      status: "active"
    },
    {
      title: "Change Password",
      description: "Update your login credentials",
      icon: ShieldCheckIcon,
      href: "/employee/change-password",
      color: "bg-red-500",
      status: "active"
    }
  ];

  const handleCheckIn = async () => {
    try {
      const data = await employeeSelfServiceAPI.markAttendance({
        type: 'check_in',
        location: 'Office',
        notes: 'Checked in via dashboard'
      });
      if (data.status === 'success') {
        toast.success(data.message || 'Successfully checked in!');
        fetchEmployeeStatus(); // Refresh status
      } else {
        toast.error(data.message || 'Failed to check in');
      }
    } catch (error) {
      console.error('Error checking in:', error);
      toast.error(error.response?.data?.message || 'Failed to check in');
    }
  };

  const handleCheckOut = async () => {
    try {
      const data = await employeeSelfServiceAPI.markAttendance({
        type: 'check_out',
        location: 'Office',
        notes: 'Checked out via dashboard'
      });
      if (data.status === 'success') {
        toast.success(data.message || 'Successfully checked out!');
        fetchEmployeeStatus(); // Refresh status
      } else {
        toast.error(data.message || 'Failed to check out');
      }
    } catch (error) {
      console.error('Error checking out:', error);
      toast.error(error.response?.data?.message || 'Failed to check out');
    }
  };

  const quickActions = [
    { 
      name: "Check In", 
      action: handleCheckIn,
      color: "bg-green-600",
      disabled: employeeStatus.onLeave || employeeStatus.lastCheckIn?.type === 'check_in'
    },
    { 
      name: "Check Out", 
      action: handleCheckOut,
      color: "bg-red-600",
      disabled: employeeStatus.onLeave || employeeStatus.lastCheckIn?.type === 'check_out'
    },
    { 
      name: "Apply Leave", 
      action: () => navigate('/employee/leaves'),
      color: "bg-blue-600",
      disabled: false
    },
    { 
      name: "View Payslip", 
      action: () => navigate('/employee/payslips'),
      color: "bg-purple-600",
      disabled: false
    },
  ];

  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { color: 'bg-green-100 text-green-800', icon: CheckCircleIcon, label: 'Active' },
      on_leave: { color: 'bg-yellow-100 text-yellow-800', icon: CalendarIcon, label: 'On Leave' },
      inactive: { color: 'bg-gray-100 text-gray-800', icon: XCircleIcon, label: 'Inactive' },
      terminated: { color: 'bg-red-100 text-red-800', icon: XCircleIcon, label: 'Terminated' }
    };
    const config = statusConfig[status] || statusConfig.active;
    const Icon = config.icon;
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        <Icon className="h-3 w-3 mr-1" />
        {config.label}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-6 text-white">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold mb-2">
              Welcome back, {user?.firstName} {user?.lastName}!
            </h1>
            <p className="text-blue-100">
              Employee ID: {profile?.employeeId || user?.username || 'N/A'} • Department: {profile?.department?.name || 'N/A'}
            </p>
            <div className="mt-2 flex items-center space-x-4">
              {getStatusBadge(employeeStatus.status)}
              {employeeStatus.onLeave && employeeStatus.leaveDetails && (
                <span className="text-yellow-200 text-sm">
                  On Leave: {employeeStatus.leaveDetails.leaveType} until {new Date(employeeStatus.leaveDetails.endDate).toLocaleDateString()}
                </span>
              )}
            </div>
            {isFirstTime && (
              <div className="mt-3 p-2 bg-yellow-500 bg-opacity-20 rounded-md border border-yellow-400">
                <p className="text-yellow-200 text-sm">
                  ⚠️ First-time login detected. Please change your password to continue.
                </p>
              </div>
            )}
          </div>
          <div className="text-right">
            <div className="text-3xl font-mono font-bold">
              {currentTime.toLocaleTimeString()}
            </div>
            <div className="text-blue-100">
              {currentTime.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Announcements Banner */}
      {announcements.length > 0 && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-lg p-4">
          <div className="flex items-start">
            <BellIcon className="h-6 w-6 text-amber-600 mr-3 mt-1 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-amber-800 mb-2">Important Announcements</h3>
              <div className="space-y-2">
                {announcements.slice(0, 3).map((announcement, index) => (
                  <div key={index} className="bg-white bg-opacity-50 rounded-md p-3 border border-amber-200">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-amber-900">{announcement.title}</h4>
                        <p className="text-sm text-amber-700 mt-1">{announcement.content}</p>
                        <p className="text-xs text-amber-600 mt-1">
                          {new Date(announcement.createdAt).toLocaleDateString()} • {announcement.priority}
                        </p>
                      </div>
                      <ArrowRightIcon className="h-4 w-4 text-amber-600 ml-2" />
                    </div>
                  </div>
                ))}
              </div>
              {announcements.length > 3 && (
                <button className="mt-2 text-sm text-amber-700 hover:text-amber-800 font-medium">
                  View all {announcements.length} announcements →
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map((action, index) => (
            <button
              key={index}
              onClick={action.action}
              disabled={action.disabled}
              className={`${action.color} text-white p-4 rounded-lg transition-all duration-200 font-medium ${
                action.disabled 
                  ? 'opacity-50 cursor-not-allowed' 
                  : 'hover:opacity-90 hover:shadow-md transform hover:scale-105'
              }`}
            >
              <div className="flex flex-col items-center">
                <span>{action.name}</span>
                {action.disabled && (
                  <span className="text-xs mt-1 opacity-75">
                    {employeeStatus.onLeave ? 'On Leave' : 'Already Done'}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Dashboard Widgets */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Quick Access</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {widgets.map((widget, index) => (
            <Link
              key={index}
              to={widget.href}
              className="group block bg-white border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-all duration-200 hover:border-blue-300 hover:-translate-y-1"
            >
              <div className="flex items-center mb-3">
                <div className={`${widget.color} p-3 rounded-lg mr-3 group-hover:scale-110 transition-transform duration-200`}>
                  <widget.icon className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors duration-200">{widget.title}</h3>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    widget.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {widget.status}
                  </span>
                </div>
              </div>
              <p className="text-sm text-gray-600 group-hover:text-gray-700 transition-colors duration-200">{widget.description}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
        <div className="space-y-3">
          {dashboard.data?.recentActivity?.length > 0 ? (
            dashboard.data.recentActivity.map((activity, index) => (
              <div key={index} className="flex items-center p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg border border-gray-200 hover:shadow-md transition-shadow duration-200">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <ClockIcon className="h-5 w-5 text-blue-600" />
                  </div>
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-medium text-gray-900">{activity.description}</p>
                  <p className="text-xs text-gray-500 mt-1">{activity.timestamp}</p>
                </div>
                <div className="flex-shrink-0">
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Completed
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-gray-500">
              <ClockIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-lg font-medium">No recent activity</p>
              <p className="text-sm">Your recent activities will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
