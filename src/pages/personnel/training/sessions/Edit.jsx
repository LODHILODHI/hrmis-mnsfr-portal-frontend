import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { usePermissions } from "../../../../hooks/usePermissions";
import {
  ArrowLeftIcon,
  CalendarIcon,
  CheckIcon,
  XMarkIcon,
  MapPinIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";
import { trainingAPI } from "../../../../api/training";
import { LoadingSpinner, Input, TextArea } from "../../../../components/shared";

const EditSession = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { hasPermission } = usePermissions();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [courses, setCourses] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [session, setSession] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    course_id: "",
    start_date: "",
    end_date: "",
    start_time: "",
    end_time: "",
    location: "",
    instructor_id: "",
    max_participants: "",
    description: "",
    objectives: "",
    materials_required: "",
    is_active: true,
  });

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [sessionRes, coursesRes, instructorsRes] = await Promise.all([
        trainingAPI.getSession(id),
        trainingAPI.getAllCourses({ is_active: true }),
        // Assuming there's an API to get instructors - you might need to create this
        Promise.resolve({ data: [] }),
      ]);

      setSession(sessionRes.data);
      setCourses(coursesRes.data?.courses || []);
      setInstructors(instructorsRes.data || []);

      // Populate form data
      setFormData({
        title: sessionRes.data.title || "",
        course_id: sessionRes.data.course_id || "",
        start_date: sessionRes.data.start_date
          ? sessionRes.data.start_date.split("T")[0]
          : "",
        end_date: sessionRes.data.end_date
          ? sessionRes.data.end_date.split("T")[0]
          : "",
        start_time: sessionRes.data.start_time || "",
        end_time: sessionRes.data.end_time || "",
        location: sessionRes.data.location || "",
        instructor_id: sessionRes.data.instructor_id || "",
        max_participants: sessionRes.data.max_participants || "",
        description: sessionRes.data.description || "",
        objectives: sessionRes.data.objectives || "",
        materials_required: sessionRes.data.materials_required || "",
        is_active: sessionRes.data.is_active !== false,
      });
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load session data");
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
      // Convert empty strings to null for numeric fields
      const submitData = {
        ...formData,
        maxParticipants: formData.maxParticipants ? parseInt(formData.maxParticipants) : null,
        minParticipants: formData.minParticipants ? parseInt(formData.minParticipants) : null,
        cost: formData.cost ? parseFloat(formData.cost) : null,
      };

      await trainingAPI.updateSession(id, submitData);
      toast.success("Training session updated successfully");
      navigate(`/personnel/training/sessions/${id}`);
    } catch (error) {
      console.error("Error updating session:", error);
      toast.error(error.response?.data?.message || "Failed to update session");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigate(`/personnel/training/sessions/${id}`);
  };

  // Check if user has permission to edit sessions
  if (!hasPermission('personnel_management', 'update')) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <XMarkIcon className="mx-auto h-12 w-12 text-red-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Access Denied</h3>
          <p className="mt-1 text-sm text-gray-500">
            You don't have permission to edit training sessions.
          </p>
          <div className="mt-6">
            <button
              onClick={() => navigate("/personnel/training")}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              <ArrowLeftIcon className="h-4 w-4 mr-2" />
              Back to Training
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!session) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">
          <CalendarIcon className="h-12 w-12 mx-auto" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Session Not Found
        </h3>
        <p className="text-gray-600 mb-4">
          The requested session could not be found.
        </p>
        <button
          onClick={() => navigate("/personnel/training")}
          className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-2" />
          Back to Training
        </button>
      </div>
    );
  }

  const selectedCourse = courses.find(
    (course) => course.id == formData.course_id
  );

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
              Edit Training Session
            </h1>
            <p className="text-gray-600">Update session information</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <CalendarIcon className="h-6 w-6 text-blue-600" />
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Session Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="title"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Session Title *
                </label>
                <Input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter session title"
                />
              </div>

              <div>
                <label
                  htmlFor="course_id"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Training Course *
                </label>
                <select
                  id="course_id"
                  name="course_id"
                  value={formData.course_id}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select course</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.title} ({course.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="description"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Description
                </label>
                <TextArea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter session description"
                />
              </div>
            </div>
          </div>

          {/* Schedule */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Schedule</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="start_date"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Start Date *
                </label>
                <Input
                  type="date"
                  id="start_date"
                  name="start_date"
                  value={formData.start_date}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label
                  htmlFor="end_date"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  End Date *
                </label>
                <Input
                  type="date"
                  id="end_date"
                  name="end_date"
                  value={formData.end_date}
                  onChange={handleInputChange}
                  required
                  min={formData.start_date}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label
                  htmlFor="start_time"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Start Time *
                </label>
                <Input
                  type="time"
                  id="start_time"
                  name="start_time"
                  value={formData.start_time}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label
                  htmlFor="end_time"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  End Time *
                </label>
                <Input
                  type="time"
                  id="end_time"
                  name="end_time"
                  value={formData.end_time}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Location and Instructor */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Location & Instructor
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="location"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Location *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <MapPinIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <Input
                    type="text"
                    id="location"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    required
                    className="w-full pl-10 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter location"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="instructor_id"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Instructor
                </label>
                <select
                  id="instructor_id"
                  name="instructor_id"
                  value={formData.instructor_id}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select instructor</option>
                  {instructors.map((instructor) => (
                    <option key={instructor.id} value={instructor.id}>
                      {instructor.first_name} {instructor.last_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="max_participants"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Max Participants
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <UserGroupIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <Input
                    type="number"
                    id="max_participants"
                    name="max_participants"
                    value={formData.max_participants}
                    onChange={handleInputChange}
                    min="1"
                    className="w-full pl-10 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., 25"
                  />
                </div>
                {selectedCourse && selectedCourse.max_participants && (
                  <p className="mt-1 text-sm text-gray-500">
                    Course limit: {selectedCourse.max_participants} participants
                  </p>
                )}
              </div>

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
                  Active Session
                </label>
              </div>
            </div>
          </div>

          {/* Session Details */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Session Details
            </h3>
            <div className="space-y-6">
              <div>
                <label
                  htmlFor="objectives"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Session Objectives
                </label>
                <TextArea
                  id="objectives"
                  name="objectives"
                  value={formData.objectives}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter session-specific objectives"
                />
              </div>

              <div>
                <label
                  htmlFor="materials_required"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Materials Required
                </label>
                <TextArea
                  id="materials_required"
                  name="materials_required"
                  value={formData.materials_required}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter materials required for this session"
                />
              </div>
            </div>
          </div>

          {/* Course Information Display */}
          {selectedCourse && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="text-sm font-medium text-blue-900 mb-2">
                Selected Course Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-blue-700 font-medium">Duration:</span>
                  <span className="text-blue-900 ml-1">
                    {selectedCourse.duration_hours} hours
                  </span>
                </div>
                <div>
                  <span className="text-blue-700 font-medium">Category:</span>
                  <span className="text-blue-900 ml-1">
                    {selectedCourse.category?.name || selectedCourse.category}
                  </span>
                </div>
                <div>
                  <span className="text-blue-700 font-medium">Level:</span>
                  <span className="text-blue-900 ml-1">
                    {selectedCourse.level?.name || selectedCourse.level}
                  </span>
                </div>
                {selectedCourse.prerequisites && (
                  <div className="md:col-span-3">
                    <span className="text-blue-700 font-medium">
                      Prerequisites:
                    </span>
                    <span className="text-blue-900 ml-1">
                      {selectedCourse.prerequisites}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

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
              className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <LoadingSpinner size="sm" />
              ) : (
                <CheckIcon className="h-4 w-4 mr-2" />
              )}
              Update Session
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditSession;
