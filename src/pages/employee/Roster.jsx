import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import {
  CalendarIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  PlusIcon,
  PencilIcon,
} from "@heroicons/react/24/outline";
import rosterAPI from "../../api/roster";
import { leaveAPI } from "../../api/leave";
import { Input, TextArea } from "../../components/shared";  
const EmployeeRoster = () => {
  const { user } = useSelector((state) => state.auth);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedLeaveType, setSelectedLeaveType] = useState("");
  const [rosterData, setRosterData] = useState(null);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPlanningForm, setShowPlanningForm] = useState(false);
  const [monthlyPlans, setMonthlyPlans] = useState({});
  const [warnings, setWarnings] = useState([]);

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  useEffect(() => {
    fetchLeaveTypes();
  }, []);

  useEffect(() => {
    if (selectedYear && selectedLeaveType) {
      fetchRosterData();
      fetchAnalytics();
    }
  }, [selectedYear, selectedLeaveType]);

  const fetchLeaveTypes = async () => {
    try {
      const response = await leaveAPI.getMyLeaveTypes();
      const types = response.data.leaveTypes || [];
      setLeaveTypes(types);
      
      // Auto-select the first leave type if none is selected
      if (types.length > 0 && !selectedLeaveType) {
        setSelectedLeaveType(types[0].id.toString());
      }
    } catch (error) {
      console.error("Error fetching leave types:", error);
      toast.error("Failed to fetch leave types");
    }
  };

  const fetchRosterData = async () => {
    try {
      setLoading(true);
      const response = await rosterAPI.getEmployeeRoster(selectedYear);
      setRosterData(response.data);
      
      // Initialize monthly plans if no data exists
      if (!response.data.roster || response.data.roster.length === 0) {
        initializeMonthlyPlans();
      } else {
        // Convert roster data to monthly plans format
        const plans = {};
        response.data.roster.forEach(entry => {
          if (entry.leaveTypeId === parseInt(selectedLeaveType)) {
            plans[entry.month] = {
              plannedDays: entry.plannedDays,
              actualDays: entry.actualDays,
              status: entry.status,
              notes: entry.notes || ""
            };
          }
        });
        setMonthlyPlans(plans);
      }
    } catch (error) {
      console.error("Error fetching roster data:", error);
      toast.error("Failed to fetch roster data");
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const response = await rosterAPI.getRosterAnalytics(selectedYear);
      setAnalytics(response.data);
      setWarnings(response.data.warnings || []);
    } catch (error) {
      console.error("Error fetching analytics:", error);
    }
  };

  const initializeMonthlyPlans = () => {
    const plans = {};
    for (let month = 1; month <= 12; month++) {
      plans[month] = {
        plannedDays: 0,
        actualDays: 0,
        status: "planned",
        notes: ""
      };
    }
    setMonthlyPlans(plans);
  };

  const handleMonthlyPlanChange = (month, field, value) => {
    setMonthlyPlans(prev => ({
      ...prev,
      [month]: {
        ...prev[month],
        [field]: value
      }
    }));
  };

  const handleSaveRoster = async () => {
    try {
      setLoading(true);
      
      // Convert monthly plans to roster data format
      const rosterEntries = Object.entries(monthlyPlans).map(([month, plan]) => ({
        month: parseInt(month),
        plannedDays: parseInt(plan.plannedDays) || 0,
        actualDays: parseInt(plan.actualDays) || 0,
        status: plan.status,
        notes: plan.notes
      }));

      await rosterAPI.createOrUpdateRoster({
        year: selectedYear,
        leaveTypeId: selectedLeaveType,
        rosterData: rosterEntries
      });

      toast.success("Roster saved successfully!");
      setShowPlanningForm(false);
      fetchRosterData();
      fetchAnalytics();
    } catch (error) {
      console.error("Error saving roster:", error);
      toast.error(error.response?.data?.message || "Failed to save roster");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "partial":
        return "bg-yellow-100 text-yellow-800";
      case "overdue":
        return "bg-red-100 text-red-800";
      default:
        return "bg-blue-100 text-blue-800";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "completed":
        return <CheckCircleIcon className="h-4 w-4" />;
      case "partial":
        return <ClockIcon className="h-4 w-4" />;
      case "overdue":
        return <ExclamationTriangleIcon className="h-4 w-4" />;
      default:
        return <CalendarIcon className="h-4 w-4" />;
    }
  };

  const calculateTotalPlanned = () => {
    return Object.values(monthlyPlans).reduce((sum, plan) => sum + (parseInt(plan.plannedDays) || 0), 0);
  };

  const calculateTotalActual = () => {
    return Object.values(monthlyPlans).reduce((sum, plan) => sum + (parseInt(plan.actualDays) || 0), 0);
  };

  const getSelectedLeaveType = () => {
    return leaveTypes.find(lt => lt.id === parseInt(selectedLeaveType));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-lg p-6 text-white">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold mb-2">Leave Roster Planning</h1>
            <p className="text-purple-100">
              Plan your annual leave distribution throughout the year
            </p>
          </div>
          <button
            onClick={() => setShowPlanningForm(true)}
            disabled={!selectedLeaveType}
            className={`px-4 py-2 rounded-lg flex items-center ${
              selectedLeaveType 
                ? 'bg-white text-purple-600 hover:bg-purple-50' 
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            Plan Roster
          </button>
        </div>
      </div>

      {/* Year and Leave Type Selection */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Year
            </label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Leave Type
            </label>
            <select
              value={selectedLeaveType}
              onChange={(e) => setSelectedLeaveType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="">Select Leave Type</option>
              {leaveTypes.map(type => (
                <option key={type.id} value={type.id}>
                  {type.name} ({type.defaultDays} days)
                </option>
              ))}
            </select>
          </div>
        </div>
        
        {!selectedLeaveType && leaveTypes.length > 0 && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-700">
              💡 <strong>Tip:</strong> Select a leave type above to start planning your annual leave roster. 
              You can plan how many days you want to take each month for the selected leave type.
            </p>
          </div>
        )}
      </div>

      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start">
            <ExclamationTriangleIcon className="h-5 w-5 text-red-400 mt-0.5 mr-3" />
            <div>
              <h3 className="text-sm font-medium text-red-800">Roster Warnings</h3>
              <div className="mt-2">
                {warnings.map((warning, index) => (
                  <p key={index} className="text-sm text-red-700">
                    {warning.message}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Roster Summary */}
      {rosterData && selectedLeaveType && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Roster Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {calculateTotalPlanned()}
              </div>
              <div className="text-sm text-blue-600">Total Planned</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {calculateTotalActual()}
              </div>
              <div className="text-sm text-green-600">Total Actual</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {calculateTotalPlanned() - calculateTotalActual()}
              </div>
              <div className="text-sm text-purple-600">Remaining Planned</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {getSelectedLeaveType()?.defaultDays || 0}
              </div>
              <div className="text-sm text-orange-600">Annual Balance</div>
            </div>
          </div>
        </div>
      )}

      {/* Monthly Roster Grid */}
      {rosterData && selectedLeaveType && (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold">Monthly Roster - {getSelectedLeaveType()?.name}</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {monthNames.map((monthName, index) => {
                const month = index + 1;
                const plan = monthlyPlans[month] || { plannedDays: 0, actualDays: 0, status: "planned", notes: "" };
                const isOverdue = plan.plannedDays > plan.actualDays && month < new Date().getMonth() + 1;
                
                return (
                  <div key={month} className={`border rounded-lg p-4 ${isOverdue ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}>
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="font-medium text-gray-900">{monthName}</h3>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(plan.status)}`}>
                        {getStatusIcon(plan.status)}
                        <span className="ml-1 capitalize">{plan.status}</span>
                      </span>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Planned:</span>
                        <span className="font-medium">{plan.plannedDays} days</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Actual:</span>
                        <span className="font-medium">{plan.actualDays} days</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Remaining:</span>
                        <span className={`font-medium ${plan.plannedDays - plan.actualDays < 0 ? 'text-red-600' : 'text-green-600'}`}>
                          {plan.plannedDays - plan.actualDays} days
                        </span>
                      </div>
                    </div>

                    {plan.notes && (
                      <div className="mt-3 p-2 bg-gray-50 rounded text-xs text-gray-600">
                        {plan.notes}
                      </div>
                    )}

                    {isOverdue && (
                      <div className="mt-2 p-2 bg-red-100 rounded text-xs text-red-700">
                        ⚠️ Overdue - planned days not taken
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Planning Form Modal */}
      {showPlanningForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-semibold mb-4">Plan Your Leave Roster</h2>
            
            {!selectedLeaveType ? (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-4">Please select a leave type from the dropdown above to start planning</p>
                <p className="text-sm text-gray-400">Choose a leave type and year, then click "Plan Roster" to begin</p>
              </div>
            ) : (
              <>
                <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                  <h3 className="font-medium text-blue-900 mb-2">
                    Planning for {getSelectedLeaveType()?.name} - {selectedYear}
                  </h3>
                  <p className="text-sm text-blue-700">
                    Total Annual Balance: {getSelectedLeaveType()?.defaultDays} days
                  </p>
                  <p className="text-sm text-blue-700">
                    Currently Planned: {calculateTotalPlanned()} days
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                  {monthNames.map((monthName, index) => {
                    const month = index + 1;
                    const plan = monthlyPlans[month] || { plannedDays: 0, actualDays: 0, status: "planned", notes: "" };
                    
                    return (
                      <div key={month} className="border rounded-lg p-4">
                        <h4 className="font-medium mb-3">{monthName}</h4>
                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Planned Days
                            </label>
                            <Input
                              type="number"
                              min="0"
                              max="31"
                              value={plan.plannedDays}
                              onChange={(e) => handleMonthlyPlanChange(month, 'plannedDays', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Notes
                            </label>
                            <TextArea
                              value={plan.notes}
                              onChange={(e) => handleMonthlyPlanChange(month, 'notes', e.target.value)}
                              rows={2}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                              placeholder="Optional notes..."
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-end space-x-3 pt-4 border-t">
                  <button
                    onClick={() => setShowPlanningForm(false)}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveRoster}
                    disabled={loading}
                    className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50"
                  >
                    {loading ? 'Saving...' : 'Save Roster'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeRoster;