import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "react-hot-toast";
import {
  CurrencyDollarIcon,
  CalendarIcon,
  DocumentTextIcon,
  PlusIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import { LoadingSpinner, ConfirmDialog } from "../../components/shared";
import { advanceSalaryRequestAPI } from "../../api/advanceSalaryRequest";
import { fetchEmployeeProfile } from "../../store/slices/employeeSlice";
import { Input, TextArea } from "../../components/shared";
const AdvanceSalaryRequest = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { profile } = useSelector((state) => state.employee);
  const [loading, setLoading] = useState(false);
  const [advanceRequests, setAdvanceRequests] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [requestToDelete, setRequestToDelete] = useState(null);

  const [formData, setFormData] = useState({
    amount: "",
    reason: "",
    repaymentPlan: "monthly",
    numberOfInstallments: "",
    installmentAmount: "",
  });

  useEffect(() => {
    // Fetch employee profile if not already loaded
    if (!profile) {
      dispatch(fetchEmployeeProfile());
    }
    
    fetchAdvanceRequests();
  }, [user, profile, dispatch]);

  const fetchAdvanceRequests = async () => {
    setLoading(true);
    try {
      const response = await advanceSalaryRequestAPI.getMyAdvanceSalaryRequests();
      const data = response?.data?.data?.advanceRequests || 
                  response?.data?.advanceRequests || 
                  response?.data || 
                  [];
      setAdvanceRequests(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching advance requests:', error);
      toast.error('Failed to fetch advance salary requests');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    try {
      const requestData = {
        ...formData,
        amount: parseFloat(formData.amount),
        numberOfInstallments: parseInt(formData.numberOfInstallments) || 1,
        installmentAmount: parseFloat(formData.installmentAmount) || parseFloat(formData.amount),
      };

      if (selectedRequest) {
        await advanceSalaryRequestAPI.updateMyAdvanceSalaryRequest(selectedRequest.id, requestData);
        toast.success('Advance salary request updated successfully');
      } else {
        await advanceSalaryRequestAPI.createMyAdvanceSalaryRequest(requestData);
        toast.success('Advance salary request submitted successfully');
      }

      setShowCreateModal(false);
      setShowEditModal(false);
      setSelectedRequest(null);
      resetForm();
      fetchAdvanceRequests();
    } catch (error) {
      console.error('Error submitting advance request:', error);
      toast.error('Failed to submit advance salary request');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (request) => {
    setSelectedRequest(request);
    setFormData({
      amount: request.amount?.toString() || "",
      reason: request.reason,
      repaymentPlan: request.repaymentPlan,
      numberOfInstallments: request.numberOfInstallments?.toString() || "",
      installmentAmount: request.installmentAmount?.toString() || "",
    });
    setShowEditModal(true);
  };

  const handleDelete = (request) => {
    setRequestToDelete(request);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    if (!requestToDelete) return;

    setLoading(true);
    try {
      await advanceSalaryRequestAPI.deleteMyAdvanceSalaryRequest(requestToDelete.id);
      toast.success('Advance salary request deleted successfully');
      fetchAdvanceRequests();
    } catch (error) {
      console.error('Error deleting advance request:', error);
      toast.error('Failed to delete advance salary request');
    } finally {
      setLoading(false);
      setShowDeleteDialog(false);
      setRequestToDelete(null);
    }
  };

  const resetForm = () => {
    setFormData({
      amount: "",
      reason: "",
      repaymentPlan: "monthly",
      numberOfInstallments: "",
      installmentAmount: "",
    });
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: "bg-yellow-100 text-yellow-800", icon: ExclamationTriangleIcon },
      approved: { color: "bg-green-100 text-green-800", icon: CheckCircleIcon },
      rejected: { color: "bg-red-100 text-red-800", icon: XCircleIcon },
      cancelled: { color: "bg-gray-100 text-gray-800", icon: XCircleIcon },
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        <Icon className="h-3 w-3 mr-1" />
        {status.toUpperCase()}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString();
  };

  const formatCurrency = (amount) => {
    if (!amount) return "-";
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const calculateInstallmentAmount = () => {
    const amount = parseFloat(formData.amount);
    const installments = parseInt(formData.numberOfInstallments);
    if (amount && installments) {
      const installmentAmount = amount / installments;
      setFormData(prev => ({ ...prev, installmentAmount: installmentAmount.toFixed(2) }));
    }
  };

  useEffect(() => {
    if (formData.amount && formData.numberOfInstallments) {
      calculateInstallmentAmount();
    }
  }, [formData.amount, formData.numberOfInstallments]);

  const renderCreateModal = () => (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Create Advance Salary Request</h3>
            <button
              onClick={() => {
                setShowCreateModal(false);
                resetForm();
              }}
              className="text-gray-400 hover:text-gray-600"
            >
              <XCircleIcon className="h-6 w-6" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Amount Requested</label>
              <Input
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Reason</label>
              <TextArea
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                rows={3}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                placeholder="Please provide a detailed reason for the advance request..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Repayment Plan</label>
              <select
                value={formData.repaymentPlan}
                onChange={(e) => setFormData({ ...formData, repaymentPlan: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                required
              >
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="lump_sum">Lump Sum</option>
              </select>
            </div>

            {formData.repaymentPlan !== 'lump_sum' && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Number of Installments</label>
                <Input
                  type="number"
                  min="1"
                  value={formData.numberOfInstallments}
                  onChange={(e) => setFormData({ ...formData, numberOfInstallments: e.target.value })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  required
                />
              </div>
            )}

            {formData.repaymentPlan !== 'lump_sum' && formData.installmentAmount && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Installment Amount</label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.installmentAmount}
                  readOnly
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50"
                />
                <p className="mt-1 text-sm text-gray-500">Automatically calculated</p>
              </div>
            )}

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={() => {
                  setShowCreateModal(false);
                  resetForm();
                }}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );

  const renderEditModal = () => (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Edit Advance Salary Request</h3>
            <button
              onClick={() => {
                setShowEditModal(false);
                setSelectedRequest(null);
                resetForm();
              }}
              className="text-gray-400 hover:text-gray-600"
            >
              <XCircleIcon className="h-6 w-6" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Amount Requested</label>
              <Input
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Reason</label>
              <TextArea
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                rows={3}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                placeholder="Please provide a detailed reason for the advance request..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Repayment Plan</label>
              <select
                value={formData.repaymentPlan}
                onChange={(e) => setFormData({ ...formData, repaymentPlan: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                required
              >
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="lump_sum">Lump Sum</option>
              </select>
            </div>

            {formData.repaymentPlan !== 'lump_sum' && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Number of Installments</label>
                <Input
                  type="number"
                  min="1"
                  value={formData.numberOfInstallments}
                  onChange={(e) => setFormData({ ...formData, numberOfInstallments: e.target.value })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  required
                />
              </div>
            )}

            {formData.repaymentPlan !== 'lump_sum' && formData.installmentAmount && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Installment Amount</label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.installmentAmount}
                  readOnly
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50"
                />
                <p className="mt-1 text-sm text-gray-500">Automatically calculated</p>
              </div>
            )}

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={() => {
                  setShowEditModal(false);
                  setSelectedRequest(null);
                  resetForm();
                }}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Updating...' : 'Update Request'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">
              Advance Salary Requests
            </h3>
            <div className="flex items-center space-x-3">
              <button className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                <FunnelIcon className="h-4 w-4 mr-2" />
                Filter
              </button>
              <button className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                <MagnifyingGlassIcon className="h-4 w-4 mr-2" />
                Search
              </button>
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center px-3 py-2 border border-transparent shadow-sm text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                New Request
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <LoadingSpinner />
            </div>
          ) : advanceRequests.length === 0 ? (
            <div className="text-center py-12">
              <CurrencyDollarIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No advance salary requests</h3>
              <p className="mt-1 text-sm text-gray-500">
                Get started by creating a new advance salary request.
              </p>
              <div className="mt-6">
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  <PlusIcon className="h-4 w-4 mr-2" />
                  New Advance Request
                </button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Repayment Plan</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Installments</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {advanceRequests.map((request) => (
                    <tr key={request.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {formatCurrency(request.amount)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                        {request.reason}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {request.repaymentPlan?.replace('_', ' ').toUpperCase()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {request.numberOfInstallments} x {formatCurrency(request.installmentAmount)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(request.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <button className="text-indigo-600 hover:text-indigo-900">
                            <EyeIcon className="h-4 w-4" />
                          </button>
                          {request.status === 'pending' && (
                            <>
                              <button 
                                onClick={() => handleEdit(request)}
                                className="text-blue-600 hover:text-blue-900"
                              >
                                <PencilIcon className="h-4 w-4" />
                              </button>
                              <button 
                                onClick={() => handleDelete(request)}
                                className="text-red-600 hover:text-red-900"
                              >
                                <TrashIcon className="h-4 w-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showCreateModal && renderCreateModal()}
      {showEditModal && renderEditModal()}
      
      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={confirmDelete}
        title="Delete Advance Salary Request"
        message="Are you sure you want to delete this advance salary request? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
      />
    </div>
  );
};

export default AdvanceSalaryRequest;
