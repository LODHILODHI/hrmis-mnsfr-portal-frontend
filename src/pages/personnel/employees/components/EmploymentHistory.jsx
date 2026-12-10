import React, { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  CheckCircleIcon,
  XMarkIcon,
  CalendarIcon,
  BuildingOfficeIcon,
  CurrencyDollarIcon,
  UserIcon,
  MapPinIcon,
  ClockIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import  employmentHistoryAPI  from "../../../../api/employmentHistory";
import { LoadingSpinner, ConfirmDialog, Input, TextArea } from "../../../../components/shared";

const EmploymentHistory = ({ employeeId }) => {
  const [employmentHistory, setEmploymentHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [formData, setFormData] = useState({
    companyName: "",
    position: "",
    startDate: "",
    endDate: "",
    isCurrent: false,
    employmentType: "full_time",
    salary: "",
    currency: "GYD",
    department: "",
    location: "",
    grade: "",
    supervisorName: "",
    supervisorTitle: "",
    responsibilities: "",
    achievements: "",
    reasonForLeaving: "",
    referenceName: "",
    referenceTitle: "",
    referenceContact: "",
    notes: "",
  });

  useEffect(() => {
    fetchEmploymentHistory();
  }, [employeeId]);

  const fetchEmploymentHistory = async () => {
    try {
      setLoading(true);
      const response = await employmentHistoryAPI.getEmployeeEmploymentHistory(employeeId);
      setEmploymentHistory(response.data?.data?.employmentHistory || []);
    } catch (error) {
      console.error("Error fetching employment history:", error);
      toast.error("Failed to load employment history");
    } finally {
      setLoading(false);
    }
  };


  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (selectedRecord) {
        await employmentHistoryAPI.updateEmploymentHistory(selectedRecord.id, formData);
        toast.success("Employment history updated successfully");
      } else {
        await employmentHistoryAPI.createEmploymentHistory(employeeId, formData);
        toast.success("Employment history added successfully");
      }
      
      setShowModal(false);
      setSelectedRecord(null);
      resetForm();
      fetchEmploymentHistory();
    } catch (error) {
      console.error("Error saving employment history:", error);
      toast.error(error.response?.data?.message || "Failed to save employment history");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (record) => {
    setSelectedRecord(record);
    setFormData({
      companyName: record.companyName || "",
      position: record.position || "",
      startDate: record.startDate || "",
      endDate: record.endDate || "",
      isCurrent: record.isCurrent || false,
      employmentType: record.employmentType || "full_time",
      salary: record.salary || "",
      currency: record.currency || "GYD",
      department: record.department || "",
      location: record.location || "",
      grade: record.grade || "",
      supervisorName: record.supervisorName || "",
      supervisorTitle: record.supervisorTitle || "",
      responsibilities: record.responsibilities || "",
      achievements: record.achievements || "",
      reasonForLeaving: record.reasonForLeaving || "",
      referenceName: record.referenceName || "",
      referenceTitle: record.referenceTitle || "",
      referenceContact: record.referenceContact || "",
      notes: record.notes || "",
    });
    setShowModal(true);
  };

  const handleView = (record) => {
    setSelectedRecord(record);
    setShowViewModal(true);
  };

  const handleDelete = async () => {
    if (!selectedRecord) return;

    try {
      await employmentHistoryAPI.deleteEmploymentHistory(selectedRecord.id);
      toast.success("Employment history deleted successfully");
      setShowDeleteDialog(false);
      setSelectedRecord(null);
      fetchEmploymentHistory();
    } catch (error) {
      console.error("Error deleting employment history:", error);
      toast.error(error.response?.data?.message || "Failed to delete employment history");
    }
  };

  const handleVerify = async (record) => {
    try {
      await employmentHistoryAPI.verifyEmploymentHistory(record.id, {
        verificationNotes: "Verified by HR",
      });
      toast.success("Employment history verified successfully");
      fetchEmploymentHistory();
    } catch (error) {
      console.error("Error verifying employment history:", error);
      toast.error(error.response?.data?.message || "Failed to verify employment history");
    }
  };

  const resetForm = () => {
    setFormData({
      companyName: "",
      position: "",
      startDate: "",
      endDate: "",
      isCurrent: false,
      employmentType: "full_time",
      salary: "",
      currency: "GYD",
      department: "",
      location: "",
      grade: "",
      supervisorName: "",
      supervisorTitle: "",
      responsibilities: "",
      achievements: "",
      reasonForLeaving: "",
      referenceName: "",
      referenceTitle: "",
      referenceContact: "",
      notes: "",
    });
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Not specified";
    try {
      return new Date(dateString).toLocaleDateString();
    } catch (error) {
      return "Invalid date";
    }
  };

  const getEmploymentTypeBadge = (type) => {
    const typeConfig = {
      full_time: { color: "bg-blue-100 text-blue-800", label: "Full Time" },
      part_time: { color: "bg-green-100 text-green-800", label: "Part Time" },
      contract: { color: "bg-yellow-100 text-yellow-800", label: "Contract" },
      temporary: { color: "bg-orange-100 text-orange-800", label: "Temporary" },
      internship: { color: "bg-purple-100 text-purple-800", label: "Internship" },
      consultant: { color: "bg-indigo-100 text-indigo-800", label: "Consultant" },
      volunteer: { color: "bg-pink-100 text-pink-800", label: "Volunteer" },
    };
    const config = typeConfig[type] || typeConfig.full_time;
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const getDuration = (startDate, endDate) => {
    if (!startDate) return "Unknown";
    
    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : new Date();
    
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    const years = Math.floor(diffDays / 365);
    const months = Math.floor((diffDays % 365) / 30);
    
    if (years > 0) {
      return `${years} year${years > 1 ? 's' : ''} ${months > 0 ? `${months} month${months > 1 ? 's' : ''}` : ''}`;
    } else if (months > 0) {
      return `${months} month${months > 1 ? 's' : ''}`;
    } else {
      return `${diffDays} day${diffDays > 1 ? 's' : ''}`;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium text-gray-900">Employment History</h3>
          <p className="mt-1 text-sm text-gray-500">
            Previous and current employment records
          </p>
        </div>
        <button
          onClick={() => {
            setSelectedRecord(null);
            resetForm();
            setShowModal(true);
          }}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
        >
          <PlusIcon className="h-4 w-4 mr-2" />
          Add Employment
        </button>
      </div>

      {/* Employment History List */}
      {employmentHistory.length > 0 ? (
        <div className="space-y-4">
          {employmentHistory.map((record) => (
            <div key={record.id} className="bg-white shadow rounded-lg p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <h4 className="text-lg font-medium text-gray-900">{record.position}</h4>
                    {record.isCurrent && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Current
                      </span>
                    )}
                    {record.isVerified && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        <CheckCircleIcon className="h-3 w-3 mr-1" />
                        Verified
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-gray-600 mt-1">{record.companyName}</p>
                  
                  <div className="mt-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="flex items-center text-sm text-gray-500">
                      <CalendarIcon className="h-4 w-4 mr-2" />
                      <span>{formatDate(record.startDate)} - {record.endDate ? formatDate(record.endDate) : "Present"}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <ClockIcon className="h-4 w-4 mr-2" />
                      <span>{getDuration(record.startDate, record.endDate)}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <BuildingOfficeIcon className="h-4 w-4 mr-2" />
                      <span>{getEmploymentTypeBadge(record.employmentType)}</span>
                    </div>
                    {record.salary && (
                      <div className="flex items-center text-sm text-gray-500">
                        <CurrencyDollarIcon className="h-4 w-4 mr-2" />
                        <span>{record.currency} {record.salary}</span>
                      </div>
                    )}
                    {record.supervisorName && (
                      <div className="flex items-center text-sm text-gray-500">
                        <UserIcon className="h-4 w-4 mr-2" />
                        <span>{record.supervisorName}</span>
                      </div>
                    )}
                    {record.location && (
                      <div className="flex items-center text-sm text-gray-500">
                        <MapPinIcon className="h-4 w-4 mr-2" />
                        <span>{record.location}</span>
                      </div>
                    )}
                  </div>

                  {record.responsibilities && (
                    <div className="mt-3">
                      <h5 className="text-sm font-medium text-gray-700">Responsibilities:</h5>
                      <p className="text-sm text-gray-600 mt-1">{record.responsibilities}</p>
                    </div>
                  )}

                  {record.achievements && (
                    <div className="mt-3">
                      <h5 className="text-sm font-medium text-gray-700">Achievements:</h5>
                      <p className="text-sm text-gray-600 mt-1">{record.achievements}</p>
                    </div>
                  )}
                </div>

                <div className="flex items-center space-x-2 ml-4">
                  <button
                    onClick={() => handleView(record)}
                    className="text-blue-600 hover:text-blue-900"
                    title="View details"
                  >
                    <EyeIcon className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleEdit(record)}
                    className="text-indigo-600 hover:text-indigo-900"
                    title="Edit"
                  >
                    <PencilIcon className="h-4 w-4" />
                  </button>
                  {!record.isVerified && (
                    <button
                      onClick={() => handleVerify(record)}
                      className="text-green-600 hover:text-green-900"
                      title="Verify"
                    >
                      <CheckCircleIcon className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setSelectedRecord(record);
                      setShowDeleteDialog(true);
                    }}
                    className="text-red-600 hover:text-red-900"
                    title="Delete"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No employment history</h3>
          <p className="mt-1 text-sm text-gray-500">
            Get started by adding employment history records.
          </p>
          <div className="mt-6">
            <button
              onClick={() => {
                setSelectedRecord(null);
                resetForm();
                setShowModal(true);
              }}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              Add Employment
            </button>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  {selectedRecord ? "Edit Employment History" : "Add Employment History"}
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    label="Company Name"
                    name="companyName"
                    type="text"
                    value={formData.companyName}
                    onChange={handleInputChange}
                    required
                  />

                  <Input
                    label="Position"
                    name="position"
                    type="text"
                    value={formData.position}
                    onChange={handleInputChange}
                    required
                  />

                  <Input
                    label="Start Date"
                    name="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    required
                  />

                  <Input
                    label="End Date"
                    name="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    disabled={formData.isCurrent}
                  />

                  <div className="md:col-span-2">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="isCurrent"
                        checked={formData.isCurrent}
                        onChange={handleInputChange}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700">This is my current employment</span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Employment Type *
                    </label>
                    <select
                      name="employmentType"
                      value={formData.employmentType}
                      onChange={handleInputChange}
                      required
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="full_time">Full Time</option>
                      <option value="part_time">Part Time</option>
                      <option value="contract">Contract</option>
                      <option value="temporary">Temporary</option>
                      <option value="internship">Internship</option>
                      <option value="consultant">Consultant</option>
                      <option value="volunteer">Volunteer</option>
                    </select>
                  </div>

                  <Input
                    label="Department"
                    name="department"
                    type="text"
                    value={formData.department}
                    onChange={handleInputChange}
                    placeholder="e.g., Human Resources, Engineering, Sales"
                  />

                  <Input
                    label="Location"
                    name="location"
                    type="text"
                    value={formData.location}
                    onChange={handleInputChange}
                    placeholder="e.g., Georgetown, New York, London"
                  />

                  <Input
                    label="Grade/Level"
                    name="grade"
                    type="text"
                    value={formData.grade}
                    onChange={handleInputChange}
                    placeholder="e.g., Senior, Manager, Director"
                  />

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Salary
                    </label>
                    <div className="flex space-x-2">
                      <Input
                        name="salary"
                        type="number"
                        value={formData.salary}
                        onChange={handleInputChange}
                        placeholder="0.00"
                        className="flex-1"
                      />
                      <select
                        name="currency"
                        value={formData.currency}
                        onChange={handleInputChange}
                        className="mt-1 block w-20 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="GYD">GYD</option>
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                      </select>
                    </div>
                  </div>

                  <Input
                    label="Supervisor Name"
                    name="supervisorName"
                    type="text"
                    value={formData.supervisorName}
                    onChange={handleInputChange}
                  />

                  <Input
                    label="Supervisor Title"
                    name="supervisorTitle"
                    type="text"
                    value={formData.supervisorTitle}
                    onChange={handleInputChange}
                  />
                </div>

                <TextArea
                  label="Responsibilities"
                  name="responsibilities"
                  value={formData.responsibilities}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Describe your main responsibilities and duties"
                />

                <TextArea
                  label="Achievements"
                  name="achievements"
                  value={formData.achievements}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Key achievements and accomplishments"
                />

                <TextArea
                  label="Reason for Leaving"
                  name="reasonForLeaving"
                  value={formData.reasonForLeaving}
                  onChange={handleInputChange}
                  rows={2}
                  placeholder="Reason for leaving this position"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    label="Reference Name"
                    name="referenceName"
                    type="text"
                    value={formData.referenceName}
                    onChange={handleInputChange}
                  />

                  <Input
                    label="Reference Title"
                    name="referenceTitle"
                    type="text"
                    value={formData.referenceTitle}
                    onChange={handleInputChange}
                  />

                  <div className="md:col-span-2">
                    <Input
                      label="Reference Contact"
                      name="referenceContact"
                      type="text"
                      value={formData.referenceContact}
                      onChange={handleInputChange}
                      placeholder="Phone number or email"
                    />
                  </div>
                </div>

                <TextArea
                  label="Additional Notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Any additional notes or comments"
                />

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                  >
                    {saving ? "Saving..." : selectedRecord ? "Update" : "Add Employment"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* View Modal */}
      {showViewModal && selectedRecord && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Employment Details</h3>
                <button
                  onClick={() => setShowViewModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Company</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedRecord.companyName}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Position</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedRecord.position}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Start Date</label>
                    <p className="mt-1 text-sm text-gray-900">{formatDate(selectedRecord.startDate)}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">End Date</label>
                    <p className="mt-1 text-sm text-gray-900">
                      {selectedRecord.endDate ? formatDate(selectedRecord.endDate) : "Present"}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Duration</label>
                    <p className="mt-1 text-sm text-gray-900">
                      {getDuration(selectedRecord.startDate, selectedRecord.endDate)}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Employment Type</label>
                    <div className="mt-1">{getEmploymentTypeBadge(selectedRecord.employmentType)}</div>
                  </div>
                  {selectedRecord.salary && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Salary</label>
                      <p className="mt-1 text-sm text-gray-900">
                        {selectedRecord.currency} {selectedRecord.salary}
                      </p>
                    </div>
                  )}
                  {selectedRecord.supervisorName && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Supervisor</label>
                      <p className="mt-1 text-sm text-gray-900">
                        {selectedRecord.supervisorName} - {selectedRecord.supervisorTitle}
                      </p>
                    </div>
                  )}
                </div>

                {selectedRecord.responsibilities && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Responsibilities</label>
                    <p className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">
                      {selectedRecord.responsibilities}
                    </p>
                  </div>
                )}

                {selectedRecord.achievements && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Achievements</label>
                    <p className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">
                      {selectedRecord.achievements}
                    </p>
                  </div>
                )}

                {selectedRecord.reasonForLeaving && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Reason for Leaving</label>
                    <p className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">
                      {selectedRecord.reasonForLeaving}
                    </p>
                  </div>
                )}

                {selectedRecord.referenceName && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Reference</label>
                    <p className="mt-1 text-sm text-gray-900">
                      {selectedRecord.referenceName} - {selectedRecord.referenceTitle}
                    </p>
                    {selectedRecord.referenceContact && (
                      <p className="mt-1 text-sm text-gray-600">{selectedRecord.referenceContact}</p>
                    )}
                  </div>
                )}

                {selectedRecord.notes && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Notes</label>
                    <p className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">
                      {selectedRecord.notes}
                    </p>
                  </div>
                )}

                <div className="flex items-center space-x-4 pt-4">
                  <span className="text-sm text-gray-500">
                    Status: {selectedRecord.isCurrent ? "Current" : "Previous"}
                  </span>
                  {selectedRecord.isVerified && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      <CheckCircleIcon className="h-3 w-3 mr-1" />
                      Verified
                    </span>
                  )}
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  onClick={() => setShowViewModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    setShowViewModal(false);
                    handleEdit(selectedRecord);
                  }}
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                >
                  Edit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete Employment History"
        message={`Are you sure you want to delete this employment history record for ${selectedRecord?.companyName}? This action cannot be undone.`}
        confirmText="Delete"
        confirmColor="red"
      />
    </div>
  );
};

export default EmploymentHistory;
