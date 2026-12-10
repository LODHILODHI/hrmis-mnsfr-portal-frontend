import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import {
  ArrowLeftIcon,
  StarIcon,
  UserIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";
import { performanceAPI } from "../../../api/performance";
import { employeeAPI } from "../../../api/employees";
import { LoadingSpinner, Input, TextArea } from "../../../components/shared";

const PerformanceForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const isEditMode = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [formData, setFormData] = useState({
    employeeId: "",
    reviewPeriod: "",
    reviewType: "annual",
    reviewDate: "",
    overallRating: 0,
    jobKnowledge: 0,
    qualityOfWork: 0,
    quantityOfWork: 0,
    communication: 0,
    teamwork: 0,
    leadership: 0,
    problemSolving: 0,
    initiative: 0,
    attendance: 0,
    adaptability: 0,
    employeeComments: "",
    reviewerComments: "",
    goals: "",
    achievements: "",
    strengths: "",
    areasForImprovement: "",
    recommendations: "",
    comments: "",
    selfReview: "",
    selfRating: 0,
    managerReview: "",
    managerRating: 0,
    developmentPlan: "",
    trainingNeeds: "",
    careerGoals: "",
    meritIncrease: "",
    bonusRecommendation: "",
    promotionRecommendation: false,
    approvalNotes: "",
    isConfidential: true,
    status: "draft",
    notes: "",
  });

  useEffect(() => {
    fetchEmployees();
    if (isEditMode) {
      fetchPerformance();
    } else {
      // Set default review date to today for new records
      setFormData((prev) => ({
        ...prev,
        reviewDate: new Date().toISOString().split("T")[0],
      }));
    }
  }, [id]);

  const fetchEmployees = async () => {
    try {
      const response = await employeeAPI.getAllEmployees();
      setEmployees(response.data?.employees || []);
    } catch (error) {
      console.error("Error fetching employees:", error);
    }
  };

  const fetchPerformance = async () => {
    try {
      setLoading(true);
      const response = await performanceAPI.getPerformance(id);
        const performance = response.data.performance ;

      setFormData({
        employeeId: performance.employeeId || "",
        reviewPeriod: performance.reviewPeriod || "",
        reviewType: performance.reviewType || "annual",
        reviewDate: performance.reviewDate
          ? performance.reviewDate.split("T")[0]
          : "",
        overallRating: performance.overallRating || 0,
        jobKnowledge: performance.jobKnowledge || 0,
        qualityOfWork: performance.qualityOfWork || 0,
        quantityOfWork: performance.quantityOfWork || 0,
        communication: performance.communication || 0,
        teamwork: performance.teamwork || 0,
        leadership: performance.leadership || 0,
        problemSolving: performance.problemSolving || 0,
        initiative: performance.initiative || 0,
        attendance: performance.attendance || 0,
        adaptability: performance.adaptability || 0,
        employeeComments: performance.employeeComments || "",
        reviewerComments: performance.reviewerComments || "",
        goals: performance.goals || "",
        achievements: performance.achievements || "",
        strengths: performance.strengths || "",
        areasForImprovement: performance.areasForImprovement || "",
        recommendations: performance.recommendations || "",
        comments: performance.comments || "",
        selfReview: performance.selfReview || "",
        selfRating: performance.selfRating || 0,
        managerReview: performance.managerReview || "",
        managerRating: performance.managerRating || 0,
        developmentPlan: performance.developmentPlan || "",
        trainingNeeds: performance.trainingNeeds || "",
        careerGoals: performance.careerGoals || "",
        meritIncrease: performance.meritIncrease || "",
        bonusRecommendation: performance.bonusRecommendation || "",
        promotionRecommendation: performance.promotionRecommendation || false,
        approvalNotes: performance.approvalNotes || "",
        isConfidential: performance.isConfidential !== undefined ? performance.isConfidential : true,
        status: performance.status || "draft",
        notes: performance.notes || "",
      });
    } catch (error) {
      toast.error("Failed to fetch performance details");
      console.error("Error fetching performance:", error);
      navigate("/personnel/performance");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleRatingChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: parseInt(value),
    }));
  };

  const calculateOverallRating = () => {
    const ratings = [
      formData.jobKnowledge || 0,
      formData.qualityOfWork || 0,
      formData.quantityOfWork || 0,
      formData.communication || 0,
      formData.teamwork || 0,
      formData.leadership || 0,
      formData.problemSolving || 0,
      formData.initiative || 0,
      formData.attendance || 0,
      formData.adaptability || 0,
    ];
    
    // Ensure all ratings are valid numbers
    const validRatings = ratings.filter(rating => 
      typeof rating === 'number' && !isNaN(rating) && rating >= 0
    );
    
    if (validRatings.length === 0) {
      return 0;
    }
    
    const sum = validRatings.reduce((sum, rating) => sum + rating, 0);
    const average = sum / validRatings.length;
    
    // Ensure the result is a valid number
    return isNaN(average) ? 0 : Math.round(average);
  };

  const renderStarRating = (field, value) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <button
          key={i}
          type="button"
          onClick={() => handleRatingChange(field, i)}
          className={`h-6 w-6 ${
            i <= value ? "text-yellow-400 fill-current" : "text-gray-300"
          } hover:text-yellow-400 transition-colors`}
        >
          <StarIcon className="h-full w-full" />
        </button>
      );
    }
    return (
      <div className="flex items-center space-x-1">
        {stars}
        <span className="ml-2 text-sm text-gray-600">({value}/5)</span>
      </div>
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const calculatedRating = calculateOverallRating();
      
      const submitData = {
        ...formData,
        overallRating: isNaN(calculatedRating) ? 0 : calculatedRating,
        // Ensure all rating fields are numbers
        jobKnowledge: parseInt(formData.jobKnowledge) || 0,
        qualityOfWork: parseInt(formData.qualityOfWork) || 0,
        quantityOfWork: parseInt(formData.quantityOfWork) || 0,
        communication: parseInt(formData.communication) || 0,
        teamwork: parseInt(formData.teamwork) || 0,
        leadership: parseInt(formData.leadership) || 0,
        problemSolving: parseInt(formData.problemSolving) || 0,
        initiative: parseInt(formData.initiative) || 0,
        attendance: parseInt(formData.attendance) || 0,
        adaptability: parseInt(formData.adaptability) || 0,
        selfRating: parseFloat(formData.selfRating) || 0,
        managerRating: parseFloat(formData.managerRating) || 0,
        meritIncrease: parseFloat(formData.meritIncrease) || null,
        bonusRecommendation: parseFloat(formData.bonusRecommendation) || null,
        // Send date in YYYY-MM-DD format for DATEONLY field
        reviewDate: formData.reviewDate || null,
      };

      if (isEditMode) {
        await performanceAPI.updatePerformance(id, submitData);
        toast.success("Performance record updated successfully");
      } else {
        await performanceAPI.createPerformance(submitData);
        toast.success("Performance record created successfully");
      }

      navigate("/personnel/performance");
    } catch (error) {
      const message = isEditMode
        ? "Failed to update performance record"
        : "Failed to create performance record";
      toast.error(message);
      console.error("Error saving performance:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEditMode) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center">
            <Link
              to="/personnel/performance"
              className="mr-4 p-2 text-gray-400 hover:text-gray-600"
            >
              <ArrowLeftIcon className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {isEditMode
                  ? "Edit Performance Review"
                  : "Add New Performance Review"}
              </h1>
              <p className="mt-2 text-gray-600">
                {isEditMode
                  ? "Update performance review information"
                  : "Create a new performance review"}
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white shadow rounded-lg">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Employee Information */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <UserIcon className="h-5 w-5 mr-2" />
                Employee Information
              </h3>
            </div>
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Employee *
                  </label>
                  <select
                    name="employeeId"
                    value={formData.employeeId}
                    onChange={handleInputChange}
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select Employee</option>
                    {employees.map((employee) => (
                      <option key={employee.id} value={employee.id}>
                        {employee.firstName} {employee.lastName} -{" "}
                        {employee.position}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Review Period *
                  </label>
                  <Input
                    type="text"
                    name="reviewPeriod"
                    value={formData.reviewPeriod}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g., Q1 2024, Annual 2024"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Review Type *
                  </label>
                  <select
                    name="reviewType"
                    value={formData.reviewType}
                    onChange={handleInputChange}
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="annual">Annual Review</option>
                    <option value="self">Self Review</option>
                    <option value="manager">Manager Review</option>
                    <option value="peer">Peer Review</option>
                    <option value="360">360 Review</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Review Date *
                  </label>
                  <Input
                    type="date"
                    name="reviewDate"
                    value={formData.reviewDate}
                    onChange={handleInputChange}
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="draft">Draft</option>
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="approved">Approved</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div>
                  <label className="flex items-center">
                    <Input
                      type="checkbox"
                      name="isConfidential"
                      checked={formData.isConfidential}
                      onChange={(e) => setFormData(prev => ({ ...prev, isConfidential: e.target.checked }))}
                      className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                    />
                    <span className="ml-2 text-sm text-gray-700">Confidential Review</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Performance Ratings */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <StarIcon className="h-5 w-5 mr-2" />
                Performance Ratings
              </h3>
            </div>
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Job Knowledge
                  </label>
                  {renderStarRating("jobKnowledge", formData.jobKnowledge)}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quality of Work
                  </label>
                  {renderStarRating("qualityOfWork", formData.qualityOfWork)}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quantity of Work
                  </label>
                  {renderStarRating("quantityOfWork", formData.quantityOfWork)}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Communication
                  </label>
                  {renderStarRating("communication", formData.communication)}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Teamwork
                  </label>
                  {renderStarRating("teamwork", formData.teamwork)}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Initiative
                  </label>
                  {renderStarRating("initiative", formData.initiative)}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Attendance
                  </label>
                  {renderStarRating("attendance", formData.attendance)}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Leadership
                  </label>
                  {renderStarRating("leadership", formData.leadership)}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Problem Solving
                  </label>
                  {renderStarRating("problemSolving", formData.problemSolving)}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Adaptability
                  </label>
                  {renderStarRating("adaptability", formData.adaptability)}
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Overall Rating (Calculated)
                  </label>
                  <div className="flex items-center">
                    {renderStarRating(
                      "overallRating",
                      calculateOverallRating()
                    )}
                    <span className="ml-4 text-sm text-gray-500">
                      Average of all ratings
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Reviews */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <DocumentTextIcon className="h-5 w-5 mr-2" />
                Reviews
              </h3>
            </div>
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Employee Comments
                  </label>
                  <TextArea
                    name="employeeComments"
                    value={formData.employeeComments}
                    onChange={handleInputChange}
                    rows={4}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Employee's self-assessment and comments..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Reviewer Comments
                  </label>
                  <TextArea
                    name="reviewerComments"
                    value={formData.reviewerComments}
                    onChange={handleInputChange}
                    rows={4}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Manager's assessment and comments..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    General Comments
                  </label>
                  <TextArea
                    name="comments"
                    value={formData.comments}
                    onChange={handleInputChange}
                    rows={4}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="General comments about the performance review..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Goals & Objectives
                  </label>
                  <TextArea
                    name="goals"
                    value={formData.goals}
                    onChange={handleInputChange}
                    rows={4}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Goals and objectives for the review period..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Key Achievements
                  </label>
                  <TextArea
                    name="achievements"
                    value={formData.achievements}
                    onChange={handleInputChange}
                    rows={4}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Key achievements during the review period..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Strengths
                  </label>
                  <TextArea
                    name="strengths"
                    value={formData.strengths}
                    onChange={handleInputChange}
                    rows={4}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Employee strengths and positive attributes..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Areas for Improvement
                  </label>
                  <TextArea
                    name="areasForImprovement"
                    value={formData.areasForImprovement}
                    onChange={handleInputChange}
                    rows={4}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Areas where the employee can improve..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Recommendations
                  </label>
                  <TextArea
                    name="recommendations"
                    value={formData.recommendations}
                    onChange={handleInputChange}
                    rows={4}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Recommendations for development and growth..."
                  />
                </div>
              </div>
            </div>

            {/* Self Review & Manager Review */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <DocumentTextIcon className="h-5 w-5 mr-2" />
                Self Review & Manager Review
              </h3>
            </div>
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Self Review
                  </label>
                  <TextArea
                    name="selfReview"
                    value={formData.selfReview}
                    onChange={handleInputChange}
                    rows={4}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Employee's self-assessment..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Self Rating
                  </label>
                  {renderStarRating("selfRating", formData.selfRating)}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Manager Review
                  </label>
                  <TextArea
                    name="managerReview"
                    value={formData.managerReview}
                    onChange={handleInputChange}
                    rows={4}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Manager's detailed review..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Manager Rating
                  </label>
                  {renderStarRating("managerRating", formData.managerRating)}
                </div>
              </div>
            </div>

            {/* Development & Career Planning */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <DocumentTextIcon className="h-5 w-5 mr-2" />
                Development & Career Planning
              </h3>
            </div>
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Development Plan
                  </label>
                  <TextArea
                    name="developmentPlan"
                    value={formData.developmentPlan}
                    onChange={handleInputChange}
                    rows={4}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Development plan for next period..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Training Needs
                  </label>
                  <TextArea
                    name="trainingNeeds"
                    value={formData.trainingNeeds}
                    onChange={handleInputChange}
                    rows={4}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Identified training needs..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Career Goals
                  </label>
                  <TextArea
                    name="careerGoals"
                    value={formData.careerGoals}
                    onChange={handleInputChange}
                    rows={4}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Career goals and aspirations..."
                  />
                </div>
              </div>
            </div>

            {/* Compensation & Recommendations */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <DocumentTextIcon className="h-5 w-5 mr-2" />
                Compensation & Recommendations
              </h3>
            </div>
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Merit Increase (%)
                  </label>
                  <Input
                    type="number"
                    name="meritIncrease"
                    value={formData.meritIncrease}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    max="100"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., 5.5"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Bonus Recommendation ($)
                  </label>
                  <Input
                    type="number"
                    name="bonusRecommendation"
                    value={formData.bonusRecommendation}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., 2500.00"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="flex items-center">
                    <Input
                      type="checkbox"
                      name="promotionRecommendation"
                      checked={formData.promotionRecommendation}
                      onChange={(e) => setFormData(prev => ({ ...prev, promotionRecommendation: e.target.checked }))}
                      className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                    />
                    <span className="ml-2 text-sm text-gray-700">Promotion Recommended</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Approval Information */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <DocumentTextIcon className="h-5 w-5 mr-2" />
                Approval Information
              </h3>
            </div>
            <div className="px-6 py-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Approval Notes
                </label>
                <TextArea
                  name="approvalNotes"
                  value={formData.approvalNotes}
                  onChange={handleInputChange}
                  rows={4}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Notes from approver..."
                />
              </div>
            </div>

            {/* Additional Information */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <DocumentTextIcon className="h-5 w-5 mr-2" />
                Additional Information
              </h3>
            </div>
            <div className="px-6 py-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Notes
                </label>
                <TextArea
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  rows={4}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Any additional notes about the performance review..."
                />
              </div>
            </div>

            {/* Form Actions */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg">
              <div className="flex justify-end space-x-3">
                <Link
                  to="/personnel/performance"
                  className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <LoadingSpinner size="sm" />
                  ) : isEditMode ? (
                    "Update Performance Review"
                  ) : (
                    "Create Performance Review"
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PerformanceForm;
