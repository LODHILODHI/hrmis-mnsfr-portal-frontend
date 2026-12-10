import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { usePermissions } from "../../../../hooks/usePermissions";
import {
  ArrowLeftIcon,
  BookOpenIcon,
  CheckIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { trainingAPI } from "../../../../api/training";
import { LoadingSpinner, Input, TextArea } from "../../../../components/shared";

const EditCourse = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { hasPermission } = usePermissions();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);
  const [levels, setLevels] = useState([]);
  const [course, setCourse] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    code: "",
    description: "",
    category: "",
    level: "",
    duration_hours: "",
    max_participants: "",
    prerequisites: "",
    learning_objectives: "",
    course_materials: "",
    assessment_method: "",
    certification_type: "",
    is_active: true,
  });

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [courseRes, categoriesRes, levelsRes] = await Promise.all([
        trainingAPI.getCourse(id),
        trainingAPI.getCourseCategories(),
        trainingAPI.getCourseLevels(),
      ]);

      setCourse(courseRes.data);
      setCategories(categoriesRes.data || []);
      setLevels(levelsRes.data || []);

      // Populate form data
      setFormData({
        title: courseRes.data.title || "",
        code: courseRes.data.code || "",
        description: courseRes.data.description || "",
        category: courseRes.data.category_id || courseRes.data.category || "",
        level: courseRes.data.level_id || courseRes.data.level || "",
        duration_hours: courseRes.data.duration_hours || "",
        max_participants: courseRes.data.max_participants || "",
        prerequisites: courseRes.data.prerequisites || "",
        learning_objectives: courseRes.data.learning_objectives || "",
        course_materials: courseRes.data.course_materials || "",
        assessment_method: courseRes.data.assessment_method || "",
        certification_type: courseRes.data.certification_type || "",
        is_active: courseRes.data.is_active !== false,
      });
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load course data");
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
        duration: formData.duration ? parseInt(formData.duration) : null,
        maxParticipants: formData.maxParticipants ? parseInt(formData.maxParticipants) : null,
        cost: formData.cost ? parseFloat(formData.cost) : null,
      };

      await trainingAPI.updateCourse(id, submitData);
      toast.success("Training course updated successfully");
      navigate(`/personnel/training/courses/${id}`);
    } catch (error) {
      console.error("Error updating course:", error);
      toast.error(error.response?.data?.message || "Failed to update course");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigate(`/personnel/training/courses/${id}`);
  };

  // Check if user has permission to edit courses
  if (!hasPermission('personnel_management', 'update')) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <XMarkIcon className="mx-auto h-12 w-12 text-red-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Access Denied</h3>
          <p className="mt-1 text-sm text-gray-500">
            You don't have permission to edit training courses.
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

  if (!course) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">
          <BookOpenIcon className="h-12 w-12 mx-auto" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Course Not Found
        </h3>
        <p className="text-gray-600 mb-4">
          The requested course could not be found.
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
              Edit Training Course
            </h1>
            <p className="text-gray-600">Update course information</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <BookOpenIcon className="h-6 w-6 text-blue-600" />
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Basic Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="title"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Course Title *
                </label>
                <Input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter course title"
                />
              </div>

              <div>
                <label
                  htmlFor="code"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Course Code *
                </label>
                <Input
                  type="text"
                  id="code"
                  name="code"
                  value={formData.code}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., TC001"
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="description"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Description *
                </label>
                <TextArea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter course description"
                />
              </div>
            </div>
          </div>

          {/* Course Details */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Course Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label
                  htmlFor="category"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Category *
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
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="level"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Level *
                </label>
                <select
                  id="level"
                  name="level"
                  value={formData.level}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select level</option>
                  {levels.map((level) => (
                    <option key={level.id} value={level.id}>
                      {level.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="duration_hours"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Duration (Hours) *
                </label>
                <Input
                  type="number"
                  id="duration_hours"
                  name="duration_hours"
                  value={formData.duration_hours}
                  onChange={handleInputChange}
                  required
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., 16"
                />
              </div>

              <div>
                <label
                  htmlFor="max_participants"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Max Participants
                </label>
                <Input
                  type="number"
                  id="max_participants"
                  name="max_participants"
                  value={formData.max_participants}
                  onChange={handleInputChange}
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., 25"
                />
              </div>

              <div>
                <label
                  htmlFor="certification_type"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Certification Type
                </label>
                <select
                  id="certification_type"
                  name="certification_type"
                  value={formData.certification_type}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select type</option>
                  <option value="certificate">Certificate</option>
                  <option value="diploma">Diploma</option>
                  <option value="badge">Badge</option>
                  <option value="none">No Certification</option>
                </select>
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
                  Active Course
                </label>
              </div>
            </div>
          </div>

          {/* Course Content */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Course Content
            </h3>
            <div className="space-y-6">
              <div>
                <label
                  htmlFor="prerequisites"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Prerequisites
                </label>
                <TextArea
                  id="prerequisites"
                  name="prerequisites"
                  value={formData.prerequisites}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter prerequisites for this course"
                />
              </div>

              <div>
                <label
                  htmlFor="learning_objectives"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Learning Objectives *
                </label>
                <TextArea
                  id="learning_objectives"
                  name="learning_objectives"
                  value={formData.learning_objectives}
                  onChange={handleInputChange}
                  required
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter learning objectives"
                />
              </div>

              <div>
                <label
                  htmlFor="course_materials"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Course Materials
                </label>
                <TextArea
                  id="course_materials"
                  name="course_materials"
                  value={formData.course_materials}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter required course materials"
                />
              </div>

              <div>
                <label
                  htmlFor="assessment_method"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Assessment Method
                </label>
                <TextArea
                  id="assessment_method"
                  name="assessment_method"
                  value={formData.assessment_method}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter assessment methods"
                />
              </div>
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
              className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <LoadingSpinner size="sm" />
              ) : (
                <CheckIcon className="h-4 w-4 mr-2" />
              )}
              Update Course
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditCourse;
