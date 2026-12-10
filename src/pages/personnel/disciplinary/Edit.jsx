import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import {
  ArrowLeftIcon,
  ExclamationTriangleIcon,
  CheckIcon,
  XMarkIcon,
  UserIcon,
  CalendarIcon,
  MapPinIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";
import { disciplinaryAPI } from "../../../api/disciplinary";
import { employeeAPI } from "../../../api/employees";
import { LoadingSpinner, Input, TextArea } from "../../../components/shared";

const EditDisciplinaryCase = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [categories, setCategories] = useState([]);
  const [severityLevels, setSeverityLevels] = useState([]);
  const [caseData, setCaseData] = useState(null);
  const [formData, setFormData] = useState({
    employee_id: "",
    case_number: "",
    category: "",
    severity_level: "",
    incident_date: "",
    incident_location: "",
    incident_description: "",
    allegations: "",
    evidence_available: "",
    witnesses: "",
    reported_by: "",
    reported_date: "",
    initial_findings: "",
    is_active: true,
  });

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [caseRes, categoriesRes, severityRes, employeesRes] = await Promise.all([
        disciplinaryAPI.getCase(id),
        disciplinaryAPI.getCaseCategories(),
        disciplinaryAPI.getSeverityLevels(),
        employeeAPI.getAllEmployees({ limit: 1000 }), // Get all employees
      ]);

      const caseData = caseRes.data.data?.case || caseRes.data.data || caseRes.data;
      setCaseData(caseData);
      
      // Handle API response structure properly
      const categoriesData = categoriesRes?.data?.data || categoriesRes?.data || [];
      const severityData = severityRes?.data?.data || severityRes?.data || [];
      const employeesData = employeesRes?.data?.data?.employees || employeesRes?.data?.employees || employeesRes?.data || [];
      
      setCategories(Array.isArray(categoriesData) ? categoriesData : []);
      setSeverityLevels(Array.isArray(severityData) ? severityData : []);
      
      // Include the employee from the case data if not already in the list
      let employeesList = Array.isArray(employeesData) ? employeesData : [];
      if (caseData.employee && !employeesList.find(emp => emp.id === caseData.employee.id)) {
        // Map the employee object from case data to match the expected format
        const caseEmployee = {
          id: caseData.employee.id,
          employee_id: caseData.employee.employeeId,
          first_name: caseData.employee.firstName,
          last_name: caseData.employee.lastName,
          firstName: caseData.employee.firstName,
          lastName: caseData.employee.lastName,
          employeeId: caseData.employee.employeeId,
        };
        employeesList = [caseEmployee, ...employeesList];
      }
      setEmployees(employeesList);

      // Populate form data - map camelCase API response to snake_case form fields
      setFormData({
        employee_id: caseData.employeeId || caseData.employee_id || "",
        case_number: caseData.caseNumber || caseData.case_number || "",
        category: caseData.category || "",
        severity_level: caseData.severity || caseData.severity_level || "",
        incident_date: caseData.incidentDate
          ? caseData.incidentDate.split("T")[0]
          : caseData.incident_date
          ? caseData.incident_date.split("T")[0]
          : "",
        incident_location: caseData.incidentLocation || caseData.incident_location || "",
        incident_description: caseData.description || caseData.incident_description || "",
        allegations: caseData.allegations || "",
        evidence_available: caseData.evidenceAvailable || caseData.evidence_available || "",
        witnesses: Array.isArray(caseData.witnesses) 
          ? caseData.witnesses.map(w => w.name || `${w.firstName || ''} ${w.lastName || ''}`).filter(Boolean).join(', ')
          : caseData.witnesses || "",
        reported_by: caseData.reportedBy || caseData.reported_by || "",
        reported_date: caseData.reportDate
          ? caseData.reportDate.split("T")[0]
          : caseData.reported_date
          ? caseData.reported_date.split("T")[0]
          : "",
        initial_findings: caseData.notes || caseData.initial_findings || "",
        is_active: caseData.status === "open" || caseData.status === "active" || (caseData.is_active !== false && caseData.is_active !== undefined),
      });
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load case data");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      await disciplinaryAPI.updateCase(id, formData);
      toast.success("Disciplinary case updated successfully");
      navigate(`/personnel/disciplinary/${id}`);
    } catch (error) {
      console.error("Error updating case:", error);
      toast.error(error.response?.data?.message || "Failed to update case");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigate(`/personnel/disciplinary/${id}`);
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!caseData) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">
          <ExclamationTriangleIcon className="h-12 w-12 mx-auto" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Case Not Found
        </h3>
        <p className="text-gray-600 mb-4">
          The requested case could not be found.
        </p>
        <button
          onClick={() => navigate("/personnel/disciplinary")}
          className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-2" />
          Back to Disciplinary Cases
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button
            onClick={handleCancel}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Edit Disciplinary Case
            </h1>
            <p className="text-gray-600">Update case information</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <ExclamationTriangleIcon className="h-6 w-6 text-red-600" />
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Case Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="case_number"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Case Number *
                </label>
                <Input
                  type="text"
                  id="case_number"
                  name="case_number"
                  value={formData.case_number}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., DC-2024-001"
                />
              </div>

              <div>
                <label
                  htmlFor="employee_id"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Employee *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <UserIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <select
                    id="employee_id"
                    name="employee_id"
                    value={formData.employee_id}
                    onChange={handleInputChange}
                    required
                    className="w-full pl-10 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select employee</option>
                    {Array.isArray(employees) && employees.map((employee) => (
                      <option key={employee.id} value={employee.id}>
                        {(employee.first_name || employee.firstName || "")} {(employee.last_name || employee.lastName || "")} -{" "}
                        {(employee.employee_id || employee.employeeId || "")}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="category"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Case Category *
                </label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select category</option>
                  {Array.isArray(categories) && categories.map((category) => (
                    <option key={category.value || category.id} value={category.value || category.id}>
                      {category.label || category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="severity_level"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Severity Level *
                </label>
                <select
                  id="severity_level"
                  name="severity_level"
                  value={formData.severity_level}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select severity</option>
                  {Array.isArray(severityLevels) && severityLevels.map((level) => (
                    <option key={level.value || level.id} value={level.value || level.id}>
                      {level.label || level.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Incident Details */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Incident Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="incident_date"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Incident Date *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <CalendarIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <Input
                    type="date"
                    id="incident_date"
                    name="incident_date"
                    value={formData.incident_date}
                    onChange={handleInputChange}
                    required
                    className="w-full pl-10 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="incident_location"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Incident Location *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <MapPinIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <Input
                    type="text"
                    id="incident_location"
                    name="incident_location"
                    value={formData.incident_location}
                    onChange={handleInputChange}
                    required
                    className="w-full pl-10 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter incident location"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="incident_description"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Incident Description *
                </label>
                <TextArea
                  id="incident_description"
                  name="incident_description"
                  value={formData.incident_description}
                  onChange={handleInputChange}
                  required
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Provide a detailed description of the incident"
                />
              </div>
            </div>
          </div>

          {/* Allegations and Evidence */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Allegations & Evidence
            </h3>
            <div className="space-y-6">
              <div>
                <label
                  htmlFor="allegations"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Specific Allegations *
                </label>
                <TextArea
                  id="allegations"
                  name="allegations"
                  value={formData.allegations}
                  onChange={handleInputChange}
                  required
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="List the specific allegations against the employee"
                />
              </div>

              <div>
                <label
                  htmlFor="evidence_available"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Available Evidence
                </label>
                <TextArea
                  id="evidence_available"
                  name="evidence_available"
                  value={formData.evidence_available}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Describe any evidence available (documents, witnesses, etc.)"
                />
              </div>

              <div>
                <label
                  htmlFor="witnesses"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Witnesses
                </label>
                <TextArea
                  id="witnesses"
                  name="witnesses"
                  value={formData.witnesses}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="List any witnesses to the incident"
                />
              </div>
            </div>
          </div>

          {/* Reporting Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Reporting Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="reported_by"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Reported By *
                </label>
                <Input
                  type="text"
                  id="reported_by"
                  name="reported_by"
                  value={formData.reported_by}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Name of person who reported the incident"
                />
              </div>

              <div>
                <label
                  htmlFor="reported_date"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Reported Date *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <CalendarIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <Input
                    type="date"
                    id="reported_date"
                    name="reported_date"
                    value={formData.reported_date}
                    onChange={handleInputChange}
                    required
                    className="w-full pl-10 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="initial_findings"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Initial Findings
                </label>
                <TextArea
                  id="initial_findings"
                  name="initial_findings"
                  value={formData.initial_findings}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Any initial findings or preliminary assessment"
                />
              </div>
            </div>
          </div>

          {/* Case Status */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Case Status
            </h3>
            <div className="flex items-center">
              <Input
                type="checkbox"
                id="is_active"
                name="is_active"
                checked={formData.is_active}
                onChange={handleInputChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label
                htmlFor="is_active"
                className="ml-2 block text-sm text-gray-900"
              >
                Active Case
              </label>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={handleCancel}
              className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <XMarkIcon className="h-4 w-4 mr-2" />
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <LoadingSpinner size="sm" />
              ) : (
                <CheckIcon className="h-4 w-4 mr-2" />
              )}
              Update Case
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditDisciplinaryCase;
