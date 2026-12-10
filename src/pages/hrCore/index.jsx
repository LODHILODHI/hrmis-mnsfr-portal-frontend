import React from "react";
import { Link } from "react-router-dom";
import { Card, Alert } from "../../components/shared";
import { usePermissions } from "../../hooks/usePermissions";
import {
  BuildingOfficeIcon,
  CurrencyDollarIcon,
  MapPinIcon,
  UserGroupIcon,
  DocumentTextIcon,
  ClockIcon,
  MegaphoneIcon,
  AcademicCapIcon,
  GlobeAltIcon,
  HeartIcon,
  BriefcaseIcon,
  CogIcon,
  ArrowPathIcon,
  CalendarIcon,
  TrophyIcon,
} from "@heroicons/react/24/outline";
import useHRCoreStats from "../../hooks/useHRCoreStats";

const HRCoreDashboard = () => {
  const { stats, loading, error, refetch } = useHRCoreStats();
  const { hasPermission } = usePermissions();

  const modules = [
    {
      title: "Leave Types",
      description: "Manage different types of leave and their configurations",
      icon: <HeartIcon className="h-8 w-8" />,
      link: "/hr-core/leave-types",
      color: "bg-blue-500",
      count: stats.leaveTypes,
    },
    {
      title: "Contract Types",
      description: "Define employment contract types and their terms",
      icon: <BriefcaseIcon className="h-8 w-8" />,
      link: "/hr-core/contract-types",
      color: "bg-green-500",
      count: stats.contractTypes,
    },
    {
      title: "Pay Scales",
      description: "Manage salary scales and compensation structures",
      icon: <CurrencyDollarIcon className="h-8 w-8" />,
      link: "/hr-core/pay-scales",
      color: "bg-yellow-500",
      count: stats.payScales,
    },
    {
      title: "Grades",
      description: "Define organizational grades and levels",
      icon: <AcademicCapIcon className="h-8 w-8" />,
      link: "/hr-core/grades",
      color: "bg-purple-500",
      count: stats.grades,
    },
    {
      title: "Locations",
      description: "Manage office locations and branches",
      icon: <MapPinIcon className="h-8 w-8" />,
      link: "/hr-core/locations",
      color: "bg-red-500",
      count: stats.locations,
    },
    {
      title: "Allowances",
      description: "Configure employee allowances and benefits",
      icon: <CurrencyDollarIcon className="h-8 w-8" />,
      link: "/hr-core/allowances",
      color: "bg-indigo-500",
      count: stats.allowances,
    },
    {
      title: "Deductions",
      description: "Manage salary deductions and withholdings",
      icon: <CurrencyDollarIcon className="h-8 w-8" />,
      link: "/hr-core/deductions",
      color: "bg-pink-500",
      count: stats.deductions,
    },
    {
      title: "Countries",
      description: "Manage countries and their information",
      icon: <GlobeAltIcon className="h-8 w-8" />,
      link: "/hr-core/countries",
      color: "bg-teal-500",
      count: stats.countries,
    },
    {
      title: "Religions",
      description: "Configure religious affiliations",
      icon: <HeartIcon className="h-8 w-8" />,
      link: "/hr-core/religions",
      color: "bg-orange-500",
      count: stats.religions,
    },
    {
      title: "Policies",
      description: "Manage HR policies and procedures",
      icon: <DocumentTextIcon className="h-8 w-8" />,
      link: "/hr-core/policies",
      color: "bg-gray-500",
      count: stats.policies,
    },
    {
      title: "Shifts",
      description: "Configure work shifts and schedules",
      icon: <ClockIcon className="h-8 w-8" />,
      link: "/hr-core/shifts",
      color: "bg-cyan-500",
      count: stats.shifts,
    },
    {
      title: "Rosters",
      description: "Manage employee work schedules and shift assignments",
      icon: <CalendarIcon className="h-8 w-8" />,
      link: "/hr-core/rosters",
      color: "bg-blue-600",
      count: stats.rosters || 0,
    },
    {
      title: "Rewards",
      description: "Manage employee rewards, recognition programs, and incentives",
      icon: <TrophyIcon className="h-8 w-8" />,
      link: "/hr-core/rewards",
      color: "bg-yellow-500",
      count: stats.rewards || 0,
    },
    {
      title: "Attendance",
      description: "Monitor and manage employee attendance records",
      icon: <UserGroupIcon className="h-8 w-8" />,
      link: "/hr-core/attendance",
      color: "bg-green-600",
      count: stats.attendance || 0,
    },
    {
      title: "Announcements",
      description: "Manage organizational announcements",
      icon: <MegaphoneIcon className="h-8 w-8" />,
      link: "/hr-core/announcements",
      color: "bg-emerald-500",
      count: stats.announcements,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Error Alert */}
      {error && (
        <Alert type="error" onClose={() => {}}>
          {error}
        </Alert>
      )}

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            HR Core Management
          </h1>
          <p className="text-gray-600 mt-1">
            Manage core HR data and configurations used across the system
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={refetch}
            disabled={loading}
            className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ArrowPathIcon className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Loading...' : 'Refresh Stats'}</span>
          </button>
          <div className="flex items-center space-x-2">
            <CogIcon className="h-5 w-5 text-gray-400" />
            <span className="text-sm text-gray-500">System Configuration</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {modules.map((module, index) => (
          hasPermission('hr_core', 'read') ? (
            <Link key={index} to={module.link}>
              <Card className="hover:shadow-lg transition-shadow duration-200 cursor-pointer group">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-lg ${module.color} text-white`}>
                      {module.icon}
                    </div>
                    <span className="text-sm font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded">
                      {loading ? (
                        <div className="animate-pulse bg-gray-200 h-4 w-6 rounded"></div>
                      ) : (
                        module.count
                      )}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                    {module.title}
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {module.description}
                  </p>
                  <div className="mt-4 flex items-center text-blue-600 text-sm font-medium group-hover:text-blue-700">
                    Manage
                    <svg
                      className="ml-1 h-4 w-4 transform group-hover:translate-x-1 transition-transform"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </div>
                </div>
              </Card>
            </Link>
          ) : (
            <div key={index} className="opacity-50 cursor-not-allowed">
              <Card className="transition-shadow duration-200">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-lg ${module.color} text-white`}>
                      {module.icon}
                    </div>
                    <span className="text-sm font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded">
                      {loading ? (
                        <div className="animate-pulse bg-gray-200 h-4 w-6 rounded"></div>
                      ) : (
                        module.count
                      )}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {module.title}
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {module.description}
                  </p>
                  <div className="mt-4 flex items-center text-gray-400 text-sm font-medium">
                    Access Denied
                  </div>
                </div>
              </Card>
            </div>
          )
        ))}
      </div>

      <div className="mt-8">
        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Quick Actions
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {hasPermission('hr_core', 'read') && (
                <Link
                  to="/hr-core/pay-scales/report"
                  className="flex items-center p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                >
                  <CurrencyDollarIcon className="h-5 w-5 text-blue-600 mr-3" />
                  <span className="text-sm font-medium text-gray-700">
                    Pay Scale Report
                  </span>
                </Link>
              )}
              {hasPermission('hr_core', 'create') && (
                <Link
                  to="/hr-core/announcements/create"
                  className="flex items-center p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                >
                  <MegaphoneIcon className="h-5 w-5 text-blue-600 mr-3" />
                  <span className="text-sm font-medium text-gray-700">
                    New Announcement
                  </span>
                </Link>
              )}
              {hasPermission('hr_core', 'create') && (
                <Link
                  to="/hr-core/policies/create"
                  className="flex items-center p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                >
                  <DocumentTextIcon className="h-5 w-5 text-blue-600 mr-3" />
                  <span className="text-sm font-medium text-gray-700">
                    New Policy
                  </span>
                </Link>
              )}
              {hasPermission('hr_core', 'create') && (
                <Link
                  to="/hr-core/shifts/create"
                  className="flex items-center p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                >
                  <ClockIcon className="h-5 w-5 text-blue-600 mr-3" />
                  <span className="text-sm font-medium text-gray-700">
                    New Shift
                  </span>
                </Link>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default HRCoreDashboard;
