import React, { useState, useEffect } from "react";
import { Card } from "../../../components/shared";
import { usePermissions } from "../../../hooks/usePermissions";
import {
  ChartBarIcon,
  DocumentTextIcon,
  CubeTransparentIcon,
  DocumentArrowUpIcon,
  ArrowTrendingUpIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";

const DocumentStatistics = () => {
  const { hasPermission } = usePermissions();
  const [stats, setStats] = useState({
    totalDocuments: 0,
    totalTemplates: 0,
    totalExtractions: 0,
    successfulExtractions: 0,
    failedExtractions: 0,
    documentsByType: {},
    recentActivity: [],
  });

  // TODO: Fetch actual statistics from API
  useEffect(() => {
    // Placeholder - replace with actual API call
    // const fetchStats = async () => {
    //   try {
    //     const response = await documentAPI.getStatistics();
    //     setStats(response.data);
    //   } catch (error) {
    //     console.error("Failed to fetch statistics:", error);
    //   }
    // };
    // fetchStats();
  }, []);

  const statCards = [
    {
      title: "Total Documents",
      value: stats.totalDocuments,
      icon: DocumentTextIcon,
      bgColor: "bg-blue-100",
      iconColor: "text-blue-600",
      description: "All documents in the system",
    },
    {
      title: "Templates",
      value: stats.totalTemplates,
      icon: CubeTransparentIcon,
      bgColor: "bg-purple-100",
      iconColor: "text-purple-600",
      description: "Available extraction templates",
    },
    {
      title: "Total Extractions",
      value: stats.totalExtractions,
      icon: DocumentArrowUpIcon,
      bgColor: "bg-green-100",
      iconColor: "text-green-600",
      description: "Data extraction attempts",
    },
    {
      title: "Success Rate",
      value:
        stats.totalExtractions > 0
          ? `${Math.round(
              (stats.successfulExtractions / stats.totalExtractions) * 100
            )}%`
          : "0%",
      icon: ArrowTrendingUpIcon,
      bgColor: "bg-indigo-100",
      iconColor: "text-indigo-600",
      description: "Successful extractions",
    },
  ];

  if (!hasPermission("documents", "read")) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-gray-500">You don't have permission to view statistics.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Document Statistics</h1>
        <p className="text-gray-600 mt-1">
          Overview of document management system metrics and analytics
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <Card key={index} className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                <p className="text-xs text-gray-500 mt-1">{stat.description}</p>
              </div>
              <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-8 w-8 ${stat.iconColor}`} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Charts and Detailed Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Documents by Type */}
        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Documents by Type
            </h3>
            {Object.keys(stats.documentsByType).length > 0 ? (
              <div className="space-y-3">
                {Object.entries(stats.documentsByType).map(([type, count]) => (
                  <div key={type} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 capitalize">{type}</span>
                    <span className="text-sm font-semibold text-gray-900">{count}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <ChartBarIcon className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                <p>No document type data available</p>
              </div>
            )}
          </div>
        </Card>

        {/* Recent Activity */}
        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Recent Activity
            </h3>
            {stats.recentActivity.length > 0 ? (
              <div className="space-y-3">
                {stats.recentActivity.map((activity, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-3 text-sm text-gray-600"
                  >
                    <ClockIcon className="h-4 w-4 text-gray-400" />
                    <span>{activity}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <ClockIcon className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                <p>No recent activity</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Coming Soon Notice */}
      <Card>
        <div className="p-6 text-center">
          <ChartBarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Advanced Analytics
          </h3>
          <p className="text-gray-600 mb-4">
            Detailed charts, trends, and analytics will be available here.
          </p>
          <p className="text-sm text-gray-500">
            Coming soon: Interactive charts, export reports, and time-based analytics.
          </p>
        </div>
      </Card>
    </div>
  );
};

export default DocumentStatistics;
