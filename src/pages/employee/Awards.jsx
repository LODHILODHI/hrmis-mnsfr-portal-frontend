import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "react-hot-toast";
import {
  TrophyIcon,
  CalendarIcon,
  DocumentTextIcon,
  EyeIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  CheckCircleIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";
import { LoadingSpinner } from "../../components/shared";
import { rewardAPI } from "../../api/rewards";
import { fetchEmployeeProfile } from "../../store/slices/employeeSlice";
import { Input } from "../../components/shared";
const Awards = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { profile } = useSelector((state) => state.employee);
  const [loading, setLoading] = useState(false);
  const [awards, setAwards] = useState([]);

  useEffect(() => {
    // Fetch employee profile if not already loaded
    if (!profile) {
      dispatch(fetchEmployeeProfile());
    }
    
    fetchAwards();
  }, [user, profile, dispatch]);

  const fetchAwards = async () => {
    setLoading(true);
    try {
      const response = await rewardAPI.getMyRewards();
      const data = response?.data?.data?.rewards || 
                  response?.data?.rewards || 
                  response?.data || 
                  [];
      setAwards(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching rewards:', error);
      toast.error('Failed to fetch rewards');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { color: "bg-green-100 text-green-800", icon: CheckCircleIcon },
      inactive: { color: "bg-gray-100 text-gray-800", icon: XCircleIcon },
    };

    const config = statusConfig[status] || statusConfig.active;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        <Icon className="h-3 w-3 mr-1" />
        {status.toUpperCase()}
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

  const getRewardCategoryColor = (category) => {
    const colors = {
      recognition: "bg-blue-100 text-blue-800",
      performance: "bg-green-100 text-green-800",
      milestone: "bg-purple-100 text-purple-800",
      achievement: "bg-yellow-100 text-yellow-800",
      service: "bg-red-100 text-red-800",
      other: "bg-gray-100 text-gray-800",
    };
    return colors[category] || colors.other;
  };

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">
              Awards & Recognition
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

        {/* Content */}
        <div className="p-6">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <LoadingSpinner />
            </div>
          ) : awards.length === 0 ? (
            <div className="text-center py-12">
              <TrophyIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No awards received</h3>
              <p className="mt-1 text-sm text-gray-500">
                Awards and recognition will appear here when you receive them.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {awards.map((reward) => (
                <div key={reward.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow duration-200">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center">
                      <div className="p-2 bg-yellow-100 rounded-lg">
                        <TrophyIcon className="h-6 w-6 text-yellow-600" />
                      </div>
                      <div className="ml-3">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRewardCategoryColor(reward.category)}`}>
                          {reward.category?.toUpperCase()}
                        </span>
                      </div>
                    </div>
                    {getStatusBadge(reward.isActive ? 'active' : 'inactive')}
                  </div>
                  
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {reward.title}
                  </h3>
                  
                  <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                    {reward.description}
                  </p>
                  
                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-gray-500">
                      <CalendarIcon className="h-4 w-4 mr-2" />
                      <span>Valid From: {formatDate(reward.validFrom)}</span>
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-500">
                      <CalendarIcon className="h-4 w-4 mr-2" />
                      <span>Valid Until: {formatDate(reward.validUntil)}</span>
                    </div>
                    
                    {reward.value && (
                      <div className="flex items-center text-sm text-gray-500">
                        <DocumentTextIcon className="h-4 w-4 mr-2" />
                        <span>Value: {formatCurrency(reward.value)}</span>
                      </div>
                    )}
                    
                    <div className="flex items-center text-sm text-gray-500">
                      <DocumentTextIcon className="h-4 w-4 mr-2" />
                      <span>Type: {reward.type?.replace('_', ' ').toUpperCase()}</span>
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <button className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800">
                      <EyeIcon className="h-4 w-4 mr-1" />
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Awards;
