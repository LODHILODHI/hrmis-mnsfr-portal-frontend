import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import {
  ArrowLeftIcon,
  TrophyIcon,
} from "@heroicons/react/24/outline";
import { rewardAPI } from "../../../api/rewards";
import { LoadingSpinner, Input, TextArea } from "../../../components/shared";

const RewardsEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [reward, setReward] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'recognition',
    type: 'non_monetary',
    value: '',
    currency: 'GYD',
    criteria: '',
    eligibility: 'all',
    eligibilityCriteria: '',
    isActive: true,
    validFrom: '',
    validUntil: '',
    maxRecipients: '',
  });

  useEffect(() => {
    if (id) {
      fetchReward();
    }
  }, [id]);

  const fetchReward = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await rewardAPI.getRewardById(id);
      const rewardData = response.data?.reward;
      setReward(rewardData);
      setFormData({
        title: rewardData.title || '',
        description: rewardData.description || '',
        category: rewardData.category || 'recognition',
        type: rewardData.type || 'non_monetary',
        value: rewardData.value || '',
        currency: rewardData.currency || 'GYD',
        criteria: rewardData.criteria || '',
        eligibility: rewardData.eligibility || 'all',
        eligibilityCriteria: rewardData.eligibilityCriteria || '',
        isActive: rewardData.isActive !== undefined ? rewardData.isActive : true,
        validFrom: rewardData.validFrom || '',
        validUntil: rewardData.validUntil || '',
        maxRecipients: rewardData.maxRecipients || '',
      });
    } catch (error) {
      console.error("Error fetching reward:", error);
      setError("Failed to load reward details. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError(null);
      
      // Prepare data for submission
      const submitData = {
        ...formData,
        value: formData.value ? parseFloat(formData.value) : null,
        maxRecipients: formData.maxRecipients ? parseInt(formData.maxRecipients) : null,
        validFrom: formData.validFrom || null,
        validUntil: formData.validUntil || null,
      };

      await rewardAPI.updateReward(id, submitData);
      toast.success("Reward updated successfully");
      navigate(`/hr-core/rewards/${id}`);
    } catch (error) {
      console.error("Error updating reward:", error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
        setError(error.response.data.message);
      } else {
        toast.error("Failed to update reward. Please try again.");
        setError("Failed to update reward. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  Error loading data
                </h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
                <div className="mt-4">
                  <Link
                    to="/hr-core/rewards"
                    className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                  >
                    <ArrowLeftIcon className="h-4 w-4 mr-2" />
                    Back to Rewards
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                to={`/hr-core/rewards/${id}`}
                className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700"
              >
                <ArrowLeftIcon className="h-4 w-4 mr-2" />
                Back to Reward
              </Link>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center">
              <div className="flex-shrink-0 h-10 w-10">
                <div className="h-10 w-10 rounded-full bg-yellow-100 flex items-center justify-center">
                  <TrophyIcon className="h-5 w-5 text-yellow-600" />
                </div>
              </div>
              <div className="ml-4">
                <h1 className="text-xl font-bold text-gray-900">Edit Reward</h1>
                <p className="text-sm text-gray-500">Update reward information</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="px-6 py-6 space-y-6">
            {/* Basic Information */}
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900">Basic Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Reward Title *</label>
                  <Input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter reward title"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Category *</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="recognition">Recognition</option>
                    <option value="performance">Performance</option>
                    <option value="achievement">Achievement</option>
                    <option value="milestone">Milestone</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Description *</label>
                <TextArea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={4}
                  required
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Describe the reward and its purpose"
                />
              </div>
            </div>

            {/* Reward Details */}
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900">Reward Details</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Type *</label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="non_monetary">Non-Monetary</option>
                    <option value="monetary">Monetary</option>
                    <option value="certificate">Certificate</option>
                    <option value="trophy">Trophy</option>
                    <option value="badge">Badge</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                
                {formData.type === 'monetary' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Value</label>
                      <Input
                        type="number"
                        name="value"
                        value={formData.value}
                        onChange={handleInputChange}
                        min="0"
                        step="0.01"
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Enter monetary value"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Currency</label>
                      <select
                        name="currency"
                        value={formData.currency}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="GYD">GYD (Guyanese Dollar)</option>
                        <option value="USD">USD (US Dollar)</option>
                        <option value="EUR">EUR (Euro)</option>
                      </select>
                    </div>
                  </>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Criteria</label>
                <TextArea
                  name="criteria"
                  value={formData.criteria}
                  onChange={handleInputChange}
                  rows={3}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Describe the criteria for earning this reward"
                />
              </div>
            </div>

            {/* Eligibility */}
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900">Eligibility</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Eligibility Type *</label>
                  <select
                    name="eligibility"
                    value={formData.eligibility}
                    onChange={handleInputChange}
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="all">All Employees</option>
                    <option value="department">Specific Department</option>
                    <option value="grade">Specific Grade</option>
                    <option value="tenure">Based on Tenure</option>
                    <option value="performance">Based on Performance</option>
                    <option value="custom">Custom Criteria</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Max Recipients</label>
                  <Input
                    type="number"
                    name="maxRecipients"
                    value={formData.maxRecipients}
                    onChange={handleInputChange}
                    min="1"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Leave empty for unlimited"
                  />
                </div>
              </div>

              {formData.eligibility !== 'all' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Eligibility Criteria</label>
                  <TextArea
                    name="eligibilityCriteria"
                    value={formData.eligibilityCriteria}
                    onChange={handleInputChange}
                    rows={3}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Describe the specific eligibility criteria"
                  />
                </div>
              )}
            </div>

            {/* Validity Period */}
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900">Validity Period</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Valid From</label>
                  <Input
                    type="date"
                    name="validFrom"
                    value={formData.validFrom}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Valid Until</label>
                  <Input
                    type="date"
                    name="validUntil"
                    value={formData.validUntil}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Status */}
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900">Status</h3>
              
              <div className="flex items-center">
                <Input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label className="ml-2 block text-sm text-gray-900">
                  Active (reward is available for assignment)
                </label>
              </div>
            </div>

            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <div className="flex">
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">
                      Error
                    </h3>
                    <div className="mt-2 text-sm text-red-700">
                      <p>{error}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Form Actions */}
            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
              <Link
                to={`/hr-core/rewards/${id}`}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400 disabled:cursor-not-allowed"
              >
                {saving ? "Updating..." : "Update Reward"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RewardsEdit;
