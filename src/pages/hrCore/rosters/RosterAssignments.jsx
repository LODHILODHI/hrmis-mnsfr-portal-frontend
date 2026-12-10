import React, { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import { 
  PlusIcon, 
  TrashIcon, 
  UserIcon,
  CalendarIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon
} from "@heroicons/react/24/outline";
import { rostersAPI } from "../../../api/hrCore";
import { employeeAPI } from "../../../api/employees";
import { Input } from "../../../components/shared";
const RosterAssignments = ({ rosterId }) => {
  const [assignments, setAssignments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);
  const [showAssignForm, setShowAssignForm] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [roster, setRoster] = useState(null);

  useEffect(() => {
    if (rosterId) {
      fetchRoster();
      fetchEmployees();
      fetchAssignments();
    }
  }, [rosterId]);

  const fetchRoster = async () => {
    try {
      const response = await rostersAPI.getById(rosterId);
      // Handle nested response structure: { status: "success", data: { rosters: {...} } }
      setRoster(response.data?.data?.rosters || response.data?.rosters || response.data);
    } catch (error) {
      console.error("Error fetching roster:", error);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await employeeAPI.getAllEmployees();
      const employeesData = response.data?.employees || response.data || [];
      setEmployees(Array.isArray(employeesData) ? employeesData : []);
    } catch (error) {
      console.error("Error fetching employees:", error);
    }
  };



  const fetchAssignments = async () => {
    try {
      setLoading(true);
      // This would need to be implemented in the backend
      const response = await rostersAPI.getAssignments(rosterId);
      // Handle nested response structure for assignments
      const assignmentsData = response.data?.data?.assignments || response.data?.assignments || response.data || [];
      setAssignments(Array.isArray(assignmentsData) ? assignmentsData : []);
    } catch (error) {
      console.error("Error fetching assignments:", error);
      // For now, set empty array if API doesn't exist
      setAssignments([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignEmployee = async (e) => {
    e.preventDefault();
    
    if (!selectedEmployee || !startDate || !endDate) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      setAssigning(true);
      
      const assignmentData = {
        rosterId: parseInt(rosterId),
        employeeId: parseInt(selectedEmployee),
        startDate: `${startDate}T00:00:00`,
        endDate: `${endDate}T23:59:59`,
        status: 'active'
      };

      // This would need to be implemented in the backend
      await rostersAPI.createAssignment(rosterId, assignmentData);
      
      toast.success("Employee assigned to roster successfully");
      setShowAssignForm(false);
      setSelectedEmployee("");
      setStartDate("");
      setEndDate("");
      
      // Refresh assignments
      await fetchAssignments();
    } catch (error) {
      console.error("Error assigning employee:", error);
      toast.error(error.message || "Failed to assign employee to roster");
    } finally {
      setAssigning(false);
    }
  };

  const handleRemoveAssignment = async (assignmentId) => {
    if (!window.confirm("Are you sure you want to remove this assignment?")) {
      return;
    }

    try {
      // This would need to be implemented in the backend
      await rostersAPI.removeAssignment(rosterId, assignmentId);
      
      toast.success("Assignment removed successfully");
      setAssignments(assignments.filter(assignment => assignment.id !== assignmentId));
    } catch (error) {
      console.error("Error removing assignment:", error);
      toast.error(error.message || "Failed to remove assignment");
    }
  };

  const getEmployeeName = (employeeId) => {
    const employee = employees.find(emp => emp.id === employeeId);
    return employee ? `${employee.firstName} ${employee.lastName}` : "Unknown Employee";
  };

  const getEmployeeId = (employeeId) => {
    const employee = employees.find(emp => emp.id === employeeId);
    return employee?.employeeId || "No ID";
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Roster Assignments
            </h2>
            {roster && (
              <p className="mt-1 text-sm text-gray-600">
                {roster.name} - {roster.code}
              </p>
            )}
          </div>
          <button
            onClick={() => setShowAssignForm(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            <PlusIcon className="-ml-1 mr-2 h-4 w-4" />
            Assign Employee
          </button>
        </div>
      </div>

      {/* Assignment Form */}
      {showAssignForm && (
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Assign Employee to Roster</h3>
                     <form onSubmit={handleAssignEmployee} className="space-y-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">
                   Employee
                 </label>
                 <select
                   value={selectedEmployee}
                   onChange={(e) => setSelectedEmployee(e.target.value)}
                   className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                   required
                 >
                   <option value="">Select Employee</option>
                   {employees.map((employee) => (
                     <option key={employee.id} value={employee.id}>
                       {employee.firstName} {employee.lastName} ({employee.employeeId})
                     </option>
                   ))}
                 </select>
               </div>
               

             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">
                   Start Date
                 </label>
                 <Input
                   type="date"
                   value={startDate}
                   onChange={(e) => setStartDate(e.target.value)}
                   className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                   required
                 />
               </div>
               
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">
                   End Date
                 </label>
                 <Input
                   type="date"
                   value={endDate}
                   onChange={(e) => setEndDate(e.target.value)}
                   className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                   required
                 />
               </div>
             </div>
            
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                                                   onClick={() => {
                    setShowAssignForm(false);
                    setSelectedEmployee("");
                    setStartDate("");
                    setEndDate("");
                  }}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={assigning}
                className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
              >
                {assigning ? "Assigning..." : "Assign Employee"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Assignments List */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Current Assignments</h3>
        </div>
        
        {assignments.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-500">
            <UserIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <p className="text-lg font-medium text-gray-900 mb-2">No assignments yet</p>
            <p className="text-sm text-gray-500">
              Get started by assigning employees to this roster
            </p>
          </div>
        ) : (
          <div className="overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Employee
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Period
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Assigned Date
                  </th>
                  <th className="relative px-6 py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {assignments.map((assignment) => (
                  <tr key={assignment.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <UserIcon className="h-6 w-6 text-blue-600" />
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {getEmployeeName(assignment.employeeId)}
                          </div>
                          <div className="text-sm text-gray-500">
                            {getEmployeeId(assignment.employeeId)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        <CalendarIcon className="h-4 w-4 text-gray-400 mr-2" />
                        <span>
                          {new Date(assignment.startDate).toLocaleDateString()} - {new Date(assignment.endDate).toLocaleDateString()}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        assignment.status === 'active' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {assignment.status === 'active' ? (
                          <>
                            <CheckCircleIcon className="h-3 w-3 mr-1" />
                            Active
                          </>
                        ) : (
                          <>
                            <XCircleIcon className="h-3 w-3 mr-1" />
                            Inactive
                          </>
                        )}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(assignment.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleRemoveAssignment(assignment.id)}
                        className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default RosterAssignments;
