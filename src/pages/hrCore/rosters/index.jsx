import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { usePermissions } from "../../../hooks/usePermissions";
import { 
  PlusIcon, 
  PencilIcon, 
  TrashIcon, 
  EyeIcon,
  CalendarIcon,
  UsersIcon,
  ClockIcon
} from "@heroicons/react/24/outline";
import { toast } from "react-hot-toast";
import { rostersAPI } from "../../../api/hrCore";
import { Input } from "../../../components/shared";
const RostersIndex = () => {
  const { hasPermission } = usePermissions();
  const [rosters, setRosters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    const fetchRosters = async () => {
      try {
        setLoading(true);
        const response = await rostersAPI.getAll();
        console.log('API Response:', response); // Debug log
        // Handle nested data structure from backend
        const rostersData = response.data.data?.rosters || response.data || [];
        console.log('Rosters Data:', rostersData); // Debug log
        console.log('Response structure:', {
          hasData: !!response.data,
          hasRosters: !!response.data?.rosters,
          dataType: typeof response.data,
          rostersType: typeof response.data?.rosters,
          isArray: Array.isArray(response.data?.rosters)
        });
        
        // Ensure we always have an array
        if (Array.isArray(rostersData)) {
          setRosters(rostersData);
        } else if (rostersData && typeof rostersData === 'object') {
          // If it's an object but not an array, try to extract array from it
          const possibleArray = Object.values(rostersData).find(val => Array.isArray(val));
          setRosters(possibleArray || []);
        } else {
          setRosters([]);
        }
        setError(null);
      } catch (err) {
        console.error('API Error:', err); // Debug log
        setError(err.message || "Failed to fetch rosters");
        toast.error("Failed to fetch rosters");
      } finally {
        setLoading(false);
      }
    };

    fetchRosters();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this roster?")) {
      try {
        await rostersAPI.delete(id);
        if (Array.isArray(rosters)) {
          setRosters(rosters.filter(roster => roster.id !== id));
        }
        toast.success("Roster deleted successfully");
      } catch (error) {
        toast.error(error.message || "Failed to delete roster");
      }
    }
  };

  const filteredRosters = (Array.isArray(rosters) ? rosters : []).filter((roster) => {
    const matchesSearch = roster.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         roster.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         roster.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || roster.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    const statusClasses = {
      active: "bg-green-100 text-green-800",
      inactive: "bg-red-100 text-red-800",
      draft: "bg-gray-100 text-gray-800"
    };
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusClasses[status] || statusClasses.draft}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getTypeBadge = (type) => {
    const typeClasses = {
      weekly: "bg-blue-100 text-blue-800",
      monthly: "bg-purple-100 text-purple-800",
      quarterly: "bg-orange-100 text-orange-800",
      custom: "bg-gray-100 text-gray-800"
    };
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${typeClasses[type] || typeClasses.custom}`}>
        {type.charAt(0).toUpperCase() + type.slice(1)}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <div className="flex">
          <div className="text-red-400">
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Error loading rosters</h3>
            <div className="mt-2 text-sm text-red-700">{error}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-semibold text-gray-900">Rosters</h1>
          <p className="mt-2 text-sm text-gray-700">
            Manage employee work schedules and shift assignments
          </p>
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
          {hasPermission('hr_core', 'create') && (
            <Link
              to="/hr-core/rosters/create"
              className="inline-flex items-center justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 sm:w-auto"
            >
              <PlusIcon className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
              Create Roster
            </Link>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Input
            type="text"
            placeholder="Search rosters..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>
        <div className="sm:w-48">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="mt-8 flex flex-col">
        <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
              <table className="min-w-full divide-y divide-gray-300">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Roster
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Period
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created
                    </th>
                    <th className="relative px-6 py-3">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredRosters.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                        <div className="flex flex-col items-center">
                          <CalendarIcon className="h-12 w-12 text-gray-400 mb-4" />
                          <p className="text-lg font-medium text-gray-900 mb-2">No rosters found</p>
                          <p className="text-sm text-gray-500">
                            {searchTerm || statusFilter !== "all" 
                              ? "Try adjusting your search or filters"
                              : "Get started by creating your first roster"
                            }
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredRosters.map((roster) => (
                      <tr key={roster.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10">
                              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                                <CalendarIcon className="h-6 w-6 text-blue-600" />
                              </div>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{roster.name}</div>
                              <div className="text-sm text-gray-500">{roster.code}</div>
                              {roster.description && (
                                <div className="text-xs text-gray-400 truncate max-w-xs">
                                  {roster.description}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getTypeBadge(roster.type)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div className="flex items-center">
                            <CalendarIcon className="h-4 w-4 text-gray-400 mr-2" />
                            <span>
                              {new Date(roster.startDate).toLocaleDateString()} - {new Date(roster.endDate).toLocaleDateString()}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(roster.status)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(roster.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end space-x-2">
                            {hasPermission('hr_core', 'read') && (
                              <Link
                                to={`/hr-core/rosters/${roster.id}`}
                                className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                              >
                                <EyeIcon className="h-4 w-4" />
                              </Link>
                            )}
                            {hasPermission('hr_core', 'update') && (
                              <Link
                                to={`/hr-core/rosters/${roster.id}/edit`}
                                className="text-indigo-600 hover:text-indigo-900 p-1 rounded hover:bg-indigo-50"
                              >
                                <PencilIcon className="h-4 w-4" />
                              </Link>
                            )}
                            {hasPermission('hr_core', 'delete') && (
                              <button
                                onClick={() => handleDelete(roster.id)}
                                className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                              >
                                <TrashIcon className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RostersIndex;
