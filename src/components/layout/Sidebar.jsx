import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { toggleSidebar } from "../../store/slices/uiSlice";
import { logout } from "../../store/slices/authSlice";
import { Tooltip } from "../shared";
import { usePermissions } from "../../hooks/usePermissions";
import { clearPermissionUpdateNotification } from "../../store/slices/authSlice";
import {
  HomeIcon,
  UserGroupIcon,
  ShieldCheckIcon,
  CogIcon,
  BellIcon,
  XMarkIcon,
  Bars3Icon,
  UserCircleIcon,
  Cog6ToothIcon,
  BriefcaseIcon,
  DocumentTextIcon,
  ClipboardDocumentListIcon,
  UserPlusIcon,
  AcademicCapIcon,
  EnvelopeIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  BuildingOfficeIcon,
  BuildingOffice2Icon,
  Squares2X2Icon,
  ClockIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  UserIcon,
  IdentificationIcon,
  BookOpenIcon,
  PresentationChartLineIcon,
  ScaleIcon,
  ShieldExclamationIcon,
  MapPinIcon,
  GlobeAltIcon,
  HeartIcon,
  MegaphoneIcon,
  ArrowRightOnRectangleIcon,
  CursorArrowRaysIcon,
  ArrowPathIcon,
  ArrowTrendingUpIcon,
  SparklesIcon,
  DocumentArrowUpIcon,
} from "@heroicons/react/24/outline";
import { NavLink } from "react-router-dom";

import mnfsrLogo from "/assets/images/mnfsr-logo.jpg";

// Admin sections (for system users)
const adminSections = [
  {
    key: "dashboard",
    title: "Dashboard",
    items: [{ name: "Dashboard", href: "/dashboard", icon: HomeIcon }],
  },
  {
    key: "job-management",
    title: "Job Management",
    items: [
      { name: "Job Inventory", href: "/job-inventory", icon: BriefcaseIcon },
      { name: "Memos", href: "/memos", icon: DocumentTextIcon },
      { name: "Job Postings", href: "/jobs", icon: ClipboardDocumentListIcon },
      { name: "Applications", href: "/applications", icon: UserPlusIcon },
      { name: "Shortlists", href: "/shortlists", icon: AcademicCapIcon },
      { name: "Interviews", href: "/interviews", icon: AcademicCapIcon },
      { name: "Offer Letters", href: "/offers", icon: EnvelopeIcon },
    ],
  },
  {
    key: "personnel-management",
    title: "Personnel Management",
    items: [
      { name: "Employees", href: "/personnel/employees", icon: UserGroupIcon },
      { name: "Attendance", href: "/personnel/attendance", icon: ClockIcon },
      {
        name: "Leave Management",
        href: "/personnel/leave",
        icon: CalendarIcon,
      },
      { name: "Payroll", href: "/personnel/payroll", icon: CurrencyDollarIcon },
      {
        name: "Performance",
        href: "/personnel/performance",
        icon: ChartBarIcon,
      },
      {
        name: "Retirement",
        href: "/personnel/retirement",
        icon: UserIcon,
      },
      {
        name: "Transfers",
        href: "/personnel/transfers",
        icon: ArrowPathIcon,
      },
      {
        name: "Promotions",
        href: "/personnel/promotions",
        icon: ArrowTrendingUpIcon,
      },
    ],
  },
  {
    key: "projects-management",
    title: "Projects Management",
    items: [
      { name: "Projects", href: "/personnel/projects", icon: ClipboardDocumentListIcon },
      { name: "Tasks", href: "/personnel/tasks", icon: Squares2X2Icon },
      { name: "KPIs", href: "/personnel/kpi", icon: ChartBarIcon },
    ],
  },
  
  {
    key: "training-development",
    title: "Training & Development",
    items: [
      {
        name: "Training Management",
        href: "/personnel/training",
        icon: BookOpenIcon,
      },
      {
        name: "Employee Training",
        href: "/personnel/training/employee-trainings",
        icon: AcademicCapIcon,
      },
    ],
  },
  {
    key: "disciplinary-management",
    title: "Disciplinary Mgmt",
    items: [
      {
        name: "Disciplinary Cases",
        href: "/personnel/disciplinary",
        icon: ScaleIcon,
      },
      // {
      //   name: "Witnesses",
      //   href: "/personnel/disciplinary/witnesses",
      //   icon: UserIcon,
      // },
      // {
      //   name: "Investigations",
      //   href: "/personnel/disciplinary/investigations",
      //   icon: ShieldExclamationIcon,
      // },
    ],
  },
  {
    key: "hr-core",
    title: "HR Core",
    items: [
      { name: "HR Core Dashboard", href: "/hr-core", icon: Cog6ToothIcon },
      { name: "Leave Types", href: "/hr-core/leave-types", icon: HeartIcon },
      {
        name: "Contract Types",
        href: "/hr-core/contract-types",
        icon: BriefcaseIcon,
      },
      {
        name: "Pay Scales",
        href: "/hr-core/pay-scales",
        icon: CurrencyDollarIcon,
      },
      { name: "Grades", href: "/hr-core/grades", icon: AcademicCapIcon },
      { name: "Locations", href: "/hr-core/locations", icon: MapPinIcon },
      {
        name: "Allowances",
        href: "/hr-core/allowances",
        icon: CurrencyDollarIcon,
      },
      {
        name: "Deductions",
        href: "/hr-core/deductions",
        icon: CurrencyDollarIcon,
      },
      
      { name: "Rewards", href: "/hr-core/rewards", icon: HeartIcon },
        
      
      { name: "Countries", href: "/hr-core/countries", icon: GlobeAltIcon },
      { name: "Religions", href: "/hr-core/religions", icon: HeartIcon },
      { name: "Policies", href: "/hr-core/policies", icon: DocumentTextIcon },
      { name: "Shifts", href: "/hr-core/shifts", icon: ClockIcon },
      { name: "Rosters", href: "/hr-core/rosters", icon: CalendarIcon },
      { name: "Attendance", href: "/hr-core/attendance", icon: UserGroupIcon },
      {
        name: "Announcements",
        href: "/hr-core/announcements",
        icon: MegaphoneIcon,
      },
    ],
  },
  {
    key: "document-mgmt",
    title: "Document Management",
    items: [
      { name: "DMS Dashboard", href: "/document-mgmt", icon: DocumentTextIcon },
      { name: "Documents", href: "/document-mgmt/documents", icon: DocumentTextIcon },
      { name: "Templates", href: "/document-mgmt/templates", icon: SparklesIcon },
      { name: "Extraction", href: "/document-mgmt/extraction", icon: DocumentArrowUpIcon },
      { name: "Statistics", href: "/document-mgmt/statistics", icon: ChartBarIcon },
    ],
  },
  {
    key: "admin",
    title: "Admin Management",
    items: [
      { name: "Users", href: "/users", icon: UserGroupIcon },
      { name: "Roles", href: "/roles", icon: ShieldCheckIcon },
      {
        name: "Ministries",
        href: "/admin/ministries",
        icon: BuildingOfficeIcon,
      },
      { name: "Agencies", href: "/admin/agencies", icon: BuildingOffice2Icon },
      { name: "Departments", href: "/admin/departments", icon: Squares2X2Icon },
      { name: "Workflow", href: "/admin/workflow", icon: ArrowPathIcon },
      { name: "Settings", href: "/settings", icon: Cog6ToothIcon },
    ],
  },
];

// Employee sections (for employee users)
const employeeSections = [
  {
    key: "dashboard",
    title: "Dashboard",
    items: [{ name: "Employee Dashboard", href: "/employee/dashboard", icon: HomeIcon }],
  },
  {
    key: "attendance",
    title: "Attendance",
    items: [
      { name: "My Attendance", href: "/employee/attendance", icon: ClockIcon },
      { name: "My Shifts", href: "/employee/shifts", icon: ClockIcon },
      { name: "Shift Roster", href: "/employee/shift-roster", icon: CalendarIcon },
    ],
  },
  {
    key: "leave",
    title: "Leave Management",
    items: [
      { name: "My Leaves", href: "/employee/leaves", icon: CalendarIcon },
      { name: "Leave Roster", href: "/employee/leave-roster", icon: ClockIcon },
    ],
  },
  {
    key: "requests",
    title: "Requests",
    items: [
      { name: "Travel Requests", href: "/employee/travel-requests", icon: MapPinIcon },
      { name: "Advance Salary", href: "/employee/advance-salary", icon: CurrencyDollarIcon },
      { name: "Overtime Requests", href: "/employee/overtime-requests", icon: ClockIcon },
    ],
  },
  {
    key: "payroll",
    title: "Payroll & Benefits",
    items: [
      { name: "My Payslips", href: "/employee/payslips", icon: CurrencyDollarIcon },
    ],
  },
  {
    key: "training",
    title: "Training",
    items: [
      { name: "My Trainings", href: "/employee/trainings", icon: AcademicCapIcon },
    ],
  },
  {
    key: "career",
    title: "Career Development",
    items: [
      { name: "Job Opportunities", href: "/employee/jobs", icon: BriefcaseIcon },
      { name: "My Applications", href: "/employee/applications", icon: DocumentTextIcon },
      // { name: "Application Tracking", href: "/employee/application-tracking", icon: CursorArrowRaysIcon },
    ],
  },
  // {
  //   key: "leave",
  //   title: "Leave Management",
  //   items: [
  //     { name: "Leave Requests", href: "/employee/leaves", icon: CalendarIcon },
  //     { name: "Leave Roster", href: "/employee/roster", icon: ClockIcon },
  //   ],
  // },
  {
    key: "tasks",
    title: "Tasks & Projects",
    items: [
      { name: "My Tasks", href: "/employee/tasks", icon: ClipboardDocumentListIcon },
      { name: "My Projects", href: "/employee/projects", icon: ClipboardDocumentListIcon },
    ],
  },
  {
    key: "recognition",
    title: "Recognition",
    items: [
      { name: "My Awards", href: "/employee/awards", icon: HeartIcon },
    ],
  },
  {
    key: "reporting",
    title: "Reporting",
    items: [
      { name: "My Reports", href: "/employee/reports", icon: ChartBarIcon },
    ],
  },
  {
    key: "promotions",
    title: "Promotions",
    items: [
      { name: "My Promotions", href: "/employee/promotions", icon: AcademicCapIcon },
    ],
  },
  {
    key: "discipline",
    title: "Discipline",
    items: [
      { name: "My Discipline", href: "/employee/discipline", icon: ShieldExclamationIcon },
    ],
  },
  {
    key: "resumption",
    title: "Resumption",
    items: [
      { name: "My Resumption", href: "/employee/resumption", icon: CalendarIcon },
    ],
  },
  {
    key: "profile",
    title: "Profile",
    items: [
      { name: "My Profile", href: "/employee/profile", icon: UserIcon },
      { name: "Change Password", href: "/employee/change-password", icon: ShieldCheckIcon },
    ],
  },
];

const Sidebar = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  const { sidebarOpen } = useSelector((state) => state.ui);
  const { user } = useSelector((state) => state.auth);
  const { hasPermission, isAdmin, permissions, loading, refreshPermissions } = usePermissions();
  const { permissionUpdateNotification } = useSelector((state) => state.auth);
  
  // Filter admin sections based on permissions
  const getFilteredAdminSections = () => {
    if (!isAdmin()) return [];
    
    // If permissions are still loading, show all sections temporarily
    if (loading || permissions.length === 0) {
      return adminSections;
    }
    
    return adminSections.filter(section => {
      // Dashboard is always visible for admin users
      if (section.key === 'dashboard') return true;
      
      // Map section keys to permission modules
      const moduleMap = {
        'job-management': 'job_management',
        'personnel-management': 'personnel_management', 
        'projects-management': 'project_management',
        'training-development': 'training_development',
        'disciplinary-management': 'disciplinary_management',
        'hr-core': 'hr_core',
        'document-mgmt': 'documents',
        'admin': 'admin_management'
      };
      
      const module = moduleMap[section.key];
      if (!module) return false;
      
      // Check if user has read permission for this module
      return hasPermission(module, 'read');
    });
  };
  
  // Determine which sections to show based on role type
  const sections = user?.role?.type === 'employee' ? employeeSections : getFilteredAdminSections();
  
  // Debug logging
  useEffect(() => {
    if (isAdmin()) {
      console.log('Sidebar - User permissions:', permissions);
      console.log('Sidebar - Filtered sections:', sections.map(s => s.key));
    }
  }, [permissions, sections, isAdmin]);

  // Auto-dismiss permission update notification
  useEffect(() => {
    if (permissionUpdateNotification) {
      const timer = setTimeout(() => {
        dispatch(clearPermissionUpdateNotification());
      }, 3000); // Auto-dismiss after 3 seconds

      return () => clearTimeout(timer);
    }
  }, [permissionUpdateNotification, dispatch]);
  
  // Show loading state if user is not loaded yet
  if (!user) {
    return null;
  }
  
  // Initialize open groups based on the sections
  const initialOpenGroups = {};
  sections.forEach(section => {
    initialOpenGroups[section.key] = false;
  });
  
    const [openGroups, setOpenGroups] = useState(initialOpenGroups);
  
  // Update openGroups when user changes
  useEffect(() => {
    const newInitialOpenGroups = {};
    sections.forEach(section => {
      newInitialOpenGroups[section.key] = false;
    });
    setOpenGroups(newInitialOpenGroups);
  }, [user?.role?.type]);
  
  const toggleGroup = (key) => setOpenGroups((s) => ({ ...s, [key]: !s[key] }));

  const handleLogout = () => {
    dispatch(logout());
    // Clear any stored data
    localStorage.clear();
    sessionStorage.clear();
    // Navigate to login page
    window.location.href = "/login";
  };

  const isActive = (href) => {
    if (href === "/dashboard") {
      return location.pathname === "/" || location.pathname === "/dashboard";
    }
    if (href === "/employee/dashboard") {
      return location.pathname === "/employee" || location.pathname === "/employee/dashboard";
    }
    // For employee routes, check if the current path matches the href exactly or starts with it
    if (user?.role?.type === 'employee') {
      return location.pathname === href || location.pathname.startsWith(href);
    }
    return location.pathname.startsWith(href);
  };

  return (
    <>
      {/* Mobile sidebar */}
      <div
        className={`fixed inset-0 z-50 lg:hidden ${
          sidebarOpen ? "block" : "hidden"
        }`}
      >
        <div
          className="fixed inset-0 bg-gray-600 bg-opacity-75"
          onClick={() => dispatch(toggleSidebar())}
        />
        <div className="fixed inset-y-0 left-0 flex w-64 flex-col bg-gradient-to-b from-white to-gray-50 shadow-2xl border-r border-gray-200">
          <div className="flex h-16 items-center justify-between px-4 bg-gradient-to-r from-primary-800 to-primary-900 flex-shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <img src={mnfsrLogo} alt="MNFSR" className="h-8 w-8 rounded-full object-cover ring-1 ring-white/40" />
              <h1 className="text-sm font-bold text-white truncate">
                {user?.role?.type === 'employee' ? 'Employee Portal' : 'MNFSR PIS'}
              </h1>
            </div>
            <div className="flex items-center space-x-2">
              {isAdmin() && (
                <Tooltip content="Refresh permissions">
                  <button
                    onClick={refreshPermissions}
                    className="text-white hover:text-gray-200 transition-colors duration-200 p-1"
                    disabled={loading}
                  >
                    <ArrowPathIcon className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
                  </button>
                </Tooltip>
              )}
              <button
                onClick={() => dispatch(toggleSidebar())}
                className="text-white hover:text-gray-200 transition-colors duration-200"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>
          </div>
          <nav className="flex-1 space-y-2 px-3 py-6 overflow-y-auto sidebar-nav">
            {isAdmin() && loading && (
              <div className="px-4 py-3 text-sm text-gray-500 italic">
                Loading permissions...
              </div>
            )}
            {sections.map((section) => (
              <div key={section.key} className="space-y-1">
                <button
                  onClick={() => toggleGroup(section.key)}
                  className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gradient-to-r hover:from-primary-50 hover:to-primary-100 hover:text-primary-700 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">
                    {section.title}
                  </span>
                  {openGroups[section.key] ? (
                    <ChevronDownIcon className="h-4 w-4 text-primary-500 transition-transform duration-200" />
                  ) : (
                    <ChevronRightIcon className="h-4 w-4 text-gray-400 transition-transform duration-200" />
                  )}
                </button>
                {openGroups[section.key] && (
                  <div className="ml-2 space-y-1 animate-fadeIn">
                    {section.items.map((item) => (
                      <NavLink
                        key={item.name}
                        to={item.href}
                        className={({ isActive }) =>
                          `group flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                            isActive
                              ? "bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-md"
                              : "text-gray-600 hover:bg-gradient-to-r hover:from-gray-50 hover:to-primary-50 hover:text-primary-700 hover:shadow-sm"
                          }`
                        }
                        onClick={() => dispatch(toggleSidebar())}
                      >
                        <item.icon
                          className={`mr-3 h-5 w-5 flex-shrink-0 transition-colors duration-200 ${
                            isActive(item.href)
                              ? "text-white"
                              : "text-gray-400 group-hover:text-primary-500"
                          }`}
                        />
                        {item.name}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            ))}
            
            {/* Logout button for employees */}
            {user?.role?.type === 'employee' && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700 rounded-lg transition-all duration-200"
                >
                  <ArrowRightOnRectangleIcon className="mr-3 h-5 w-5" />
                  Sign Out
                </button>
              </div>
            )}
          </nav>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex min-h-0 flex-1 flex-col bg-gradient-to-b from-white to-gray-50 shadow-2xl border-r border-gray-200">
          <div className="flex h-16 items-center justify-between px-4 bg-gradient-to-r from-primary-800 to-primary-900 flex-shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <img src={mnfsrLogo} alt="MNFSR" className="h-8 w-8 rounded-full object-cover ring-1 ring-white/40" />
              <h1 className="text-sm font-bold text-white truncate">
                {user?.role?.type === 'employee' ? 'Employee Portal' : 'MNFSR PIS'}
              </h1>
            </div>
            {isAdmin() && (
              <Tooltip content="Refresh permissions">
                <button
                  onClick={refreshPermissions}
                  className="text-white hover:text-gray-200 transition-colors duration-200 p-1"
                  disabled={loading}
                >
                  <ArrowPathIcon className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </Tooltip>
            )}
          </div>
          <nav className="flex-1 space-y-2 px-3 py-2 overflow-y-auto sidebar-nav">
            {isAdmin() && loading && (
              <div className="px-4 py-3 text-sm text-gray-500 italic">
                Loading permissions...
              </div>
            )}
            {isAdmin() && permissionUpdateNotification && (
              <div className="px-4 py-3 text-sm text-green-600 bg-green-50 rounded-lg border border-green-200">
                {permissionUpdateNotification}
              </div>
            )}
            {sections.map((section) => (
              <div key={section.key} className="space-y-1">
                <button
                  onClick={() => toggleGroup(section.key)}
                  className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gradient-to-r hover:from-primary-50 hover:to-primary-100 hover:text-primary-700 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">
                    {section.title}
                  </span>
                  {openGroups[section.key] ? (
                    <ChevronDownIcon className="h-4 w-4 text-primary-500 transition-transform duration-200" />
                  ) : (
                    <ChevronRightIcon className="h-4 w-4 text-gray-400 transition-transform duration-200" />
                  )}
                </button>
                {openGroups[section.key] && (
                  <div className="ml-2 space-y-1 animate-fadeIn">
                    {section.items.map((item) => (
                      <NavLink
                        key={item.name}
                        to={item.href}
                        className={({ isActive }) =>
                          `group flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                            isActive
                              ? "bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-md"
                              : "text-gray-600 hover:bg-gradient-to-r hover:from-gray-50 hover:to-primary-50 hover:text-primary-700 hover:shadow-sm"
                          }`
                        }
                      >
                        <item.icon
                          className={`mr-3 h-5 w-5 flex-shrink-0 transition-colors duration-200 ${
                            isActive(item.href)
                              ? "text-white"
                              : "text-gray-400 group-hover:text-primary-500"
                          }`}
                        />
                        {item.name}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            ))}
            
            {/* Logout button for employees */}
            {user?.role?.type === 'employee' && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700 rounded-lg transition-all duration-200"
                >
                  <ArrowRightOnRectangleIcon className="mr-3 h-5 w-5" />
                  Sign Out
                </button>
              </div>
            )}
          </nav>
          <div className="flex flex-col py-3 justify-center items-center border-t border-gray-200 bg-white">
            <img src={mnfsrLogo} alt="MNFSR" className="h-10 w-10 rounded-full object-cover mb-1" />
            <p className="text-gray-500 text-[10px] tracking-[0.16em] uppercase">Powered by</p>
            <p className="text-primary-800 text-sm font-semibold tracking-wide">MNFSR</p>
          </div>
        </div>
        
      </div>
      
    </>
  );
};

export default Sidebar;
