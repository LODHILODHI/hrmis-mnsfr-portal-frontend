import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { 
  ArrowLeftIcon, 
  PencilIcon, 
  TrashIcon,
  CalendarIcon, 
  ClockIcon, 
  UsersIcon,
  BuildingOfficeIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';
import { fetchRoster, deleteRoster, clearRosterError } from '../../../store/slices/hrSlice';
import RosterAssignments from './RosterAssignments';
import { shiftsAPI } from '../../../api/hrCore';
import axiosInstance from '../../../api/axios';
import { Input, TextArea } from "../../../components/shared";
const RosterDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const { currentRoster: roster, loading, error } = useSelector((state) => state.hr.rosters);
  
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [configuredShifts, setConfiguredShifts] = useState([]);
  const [shiftsLoading, setShiftsLoading] = useState(false);

  useEffect(() => {
    if (id) {
      fetchConfiguredShifts();

      dispatch(fetchRoster(id));
    }
  }, [dispatch, id]);

  const fetchConfiguredShifts = async () => {
    try {
      setShiftsLoading(true);
      const response = await axiosInstance.get(`/hr-core/rosters/${id}/configured-shifts`);
      
      if (response.status === 200) {
        const data = response.data;
        setConfiguredShifts(data.data?.shifts || []);
      } else {
        setConfiguredShifts([]);
      }
    } catch (error) {
      console.error('Error fetching configured shifts:', error);
      setConfiguredShifts([]);
    } finally {
      setShiftsLoading(false);
    }
  };

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearRosterError());
    }
  }, [error, dispatch]);

  const handleDelete = async () => {
    try {
      await dispatch(deleteRoster(id)).unwrap();
      toast.success('Roster deleted successfully!');
      navigate('/hr-core/rosters');
    } catch (error) {
      console.error('Failed to delete roster:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
        return 'bg-red-100 text-red-800';
      case 'draft':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!roster) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">Roster not found</h1>
            <p className="text-gray-600 mt-2">The roster you're looking for doesn't exist.</p>
            <button
              onClick={() => navigate('/hr-core/rosters')}
              className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Back to Rosters
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/hr-core/rosters')}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <ArrowLeftIcon className="h-6 w-6" />
              </button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{roster.name}</h1>
                <p className="text-gray-600 mt-1">Roster Details</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => navigate(`/hr-core/rosters/${id}/edit`)}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <PencilIcon className="h-4 w-4" />
                <span>Edit</span>
              </button>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors flex items-center space-x-2"
              >
                <TrashIcon className="h-4 w-4" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>

        {/* Roster Information */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Basic Information</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500">Roster Code</label>
                  <p className="mt-1 text-sm text-gray-900 font-mono">{roster.code}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Department</label>
                  <div className="mt-1 flex items-center space-x-2">
                    <BuildingOfficeIcon className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-900">Department {roster.departmentId}</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Type</label>
                  <div className="mt-1 flex items-center space-x-2">
                    <ClockIcon className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-900 capitalize">{roster.type}</span>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500">Status</label>
                  <div className="mt-1">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(roster.status)}`}>
                      {roster.status === 'active' && <CheckCircleIcon className="h-3 w-3 mr-1" />}
                      {roster.status === 'inactive' && <XCircleIcon className="h-3 w-3 mr-1" />}
                      {roster.status === 'draft' && <ClockIcon className="h-3 w-3 mr-1" />}
                      {roster.status}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Start Date</label>
                  <div className="mt-1 flex items-center space-x-2">
                    <CalendarIcon className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-900">
                      {roster.startDate ? new Date(roster.startDate).toLocaleDateString() : 'Not set'}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">End Date</label>
                  <div className="mt-1 flex items-center space-x-2">
                    <CalendarIcon className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-900">
                      {roster.endDate ? new Date(roster.endDate).toLocaleDateString() : 'Not set'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            {roster.description && (
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-500">Description</label>
                <p className="mt-1 text-sm text-gray-900">{roster.description}</p>
              </div>
            )}

            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-500">Default Roster</label>
              <div className="mt-1 flex items-center space-x-2">
                {roster.isDefault ? (
                  <>
                    <CheckCircleIcon className="h-4 w-4 text-green-500" />
                    <span className="text-sm text-green-700">Yes, this is the default roster for the department</span>
                  </>
                ) : (
                  <>
                    <XCircleIcon className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-500">No, this is not the default roster</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Roster Assignments */}
        <RosterAssignments rosterId={roster.id} />

        {/* Shift Information */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Shift Information</h2>
              <button 
                onClick={() => navigate(`/hr-core/rosters/${id}/configure-shifts`)}
                className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Configure Shifts
              </button>
            </div>
          </div>
          <div className="p-6">
            {shiftsLoading ? (
              <div className="flex justify-center items-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : configuredShifts.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                <ClockIcon className="h-12 w-12 mx-auto text-gray-300 mb-4" />
                <p className="text-lg font-medium">No shifts configured yet</p>
                <p className="text-sm">Configure shifts for this roster to define working hours</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {configuredShifts.map((shift) => (
                    <div key={shift.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-medium text-gray-900">{shift.name}</h3>
                          <p className="text-sm text-gray-500 font-mono">{shift.code}</p>
                          <div className="mt-2 flex items-center space-x-4 text-sm text-gray-600">
                            <span className="flex items-center space-x-1">
                              <ClockIcon className="h-4 w-4" />
                              <span>{shift.startTime} - {shift.endTime}</span>
                            </span>
                            <span className="capitalize">{shift.type}</span>
                          </div>
                          {shift.description && (
                            <p className="text-sm text-gray-600 mt-2">{shift.description}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <ClockIcon className="h-5 w-5 text-blue-600" />
                    <span className="text-sm font-medium text-blue-800">
                      {configuredShifts.length} shift{configuredShifts.length !== 1 ? 's' : ''} configured for this roster
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3 text-center">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
                  <TrashIcon className="h-6 w-6 text-red-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mt-4">Delete Roster</h3>
                <div className="mt-2 px-7">
                  <p className="text-sm text-gray-500">
                    Are you sure you want to delete this roster? This action cannot be undone.
                  </p>
                </div>
                <div className="flex justify-center space-x-4 mt-6">
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDelete}
                    className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RosterDetail;
