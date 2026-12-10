import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { 
  ArrowLeftIcon, 
  PlusIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';
import { fetchShifts } from '../../../store/slices/hrSlice';
import { shiftsAPI } from '../../../api/hrCore';
import axiosInstance from '../../../api/axios';

const ConfigureShifts = () => {
  const { id: rosterId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const { data: shifts, loading } = useSelector((state) => state.hr.shifts);
  const [selectedShifts, setSelectedShifts] = useState([]);

  useEffect(() => {
    dispatch(fetchShifts());
  }, [dispatch]);

  const handleShiftToggle = (shiftId) => {
    setSelectedShifts(prev => 
      prev.includes(shiftId) 
        ? prev.filter(id => id !== shiftId)
        : [...prev, shiftId]
    );
  };

  const handleSaveConfiguration = async () => {
    try {
      // Save the selected shifts to the roster configuration
      const response = await axiosInstance.post(`/hr-core/rosters/${rosterId}/configure-shifts`, {
        shiftIds: selectedShifts
      });

      if (response.status === 200) {
        toast.success('Shift configuration updated successfully!');
        navigate(`/hr-core/rosters/${rosterId}`);
      } else {
        toast.error(response.data?.message || 'Failed to update shift configuration');
      }
    } catch (error) {
      console.error('Error saving configuration:', error);
      toast.error(error.response?.data?.message || 'Failed to update shift configuration');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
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
                onClick={() => navigate(`/hr-core/rosters/${rosterId}`)}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <ArrowLeftIcon className="h-6 w-6" />
              </button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Configure Shifts</h1>
                <p className="text-gray-600 mt-1">Select shifts for this roster</p>
              </div>
            </div>
            <button
              onClick={handleSaveConfiguration}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <CheckCircleIcon className="h-4 w-4" />
              <span>Save Configuration</span>
            </button>
          </div>
        </div>

        {/* Shifts List */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Available Shifts</h2>
            <p className="text-sm text-gray-600 mt-1">
              Select the shifts that will be available for this roster
            </p>
          </div>
          
          {shifts.length === 0 ? (
            <div className="px-6 py-12 text-center text-gray-500">
              <ClockIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">No shifts available</p>
              <p className="text-sm text-gray-500">
                Create some shifts first before configuring this roster
              </p>
              <button 
                onClick={() => navigate('/hr-core/shifts/create')}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center mx-auto space-x-2"
              >
                <PlusIcon className="h-4 w-4" />
                <span>Create Shift</span>
              </button>
            </div>
          ) : (
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {shifts.map((shift) => (
                  <div
                    key={shift.id}
                    className={`border rounded-lg p-4 cursor-pointer transition-all ${
                      selectedShifts.includes(shift.id)
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => handleShiftToggle(shift.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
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
                      <div className="ml-4">
                        {selectedShifts.includes(shift.id) ? (
                          <CheckCircleIcon className="h-6 w-6 text-blue-600" />
                        ) : (
                          <div className="h-6 w-6 border-2 border-gray-300 rounded-full" />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {selectedShifts.length > 0 && (
                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <CheckCircleIcon className="h-5 w-5 text-blue-600" />
                    <span className="text-sm font-medium text-blue-800">
                      {selectedShifts.length} shift{selectedShifts.length !== 1 ? 's' : ''} selected
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ConfigureShifts;
