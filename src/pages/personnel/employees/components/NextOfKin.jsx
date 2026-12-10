import React, { useState, useEffect } from "react";
import { 
  CheckIcon, 
  PlusIcon, 
  PencilIcon, 
  TrashIcon, 
  XMarkIcon,
  ExclamationTriangleIcon 
} from "@heroicons/react/24/outline";
import { LoadingSpinner, Input, TextArea } from "../../../../components/shared";
import { nextOfKinAPI } from "../../../../api/nextOfKin";

const NextOfKin = ({ employeeId }) => {
  const [nextOfKins, setNextOfKins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    relationship: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    country: "",
    isEmergencyContact: false,
  });

  useEffect(() => {
    fetchNextOfKins();
  }, [employeeId]);

  const fetchNextOfKins = async () => {
    try {
      setLoading(true);
      const response = await nextOfKinAPI.getNextOfKinsByEmployee(employeeId);
      setNextOfKins(response.data?.data?.nextOfKins || []);
    } catch (error) {
      console.error("Error fetching next of kin:", error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      relationship: "",
      phone: "",
      email: "",
      address: "",
      city: "",
      state: "",
      postalCode: "",
      country: "",
      isEmergencyContact: false,
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      
      if (editingId) {
        await nextOfKinAPI.updateNextOfKin(editingId, formData);
      } else {
        await nextOfKinAPI.createNextOfKin(employeeId, formData);
      }
      
      await fetchNextOfKins();
      resetForm();
    } catch (error) {
      console.error("Error saving next of kin:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (nextOfKin) => {
    setFormData({
      name: nextOfKin.name || "",
      relationship: nextOfKin.relationship || "",
      phone: nextOfKin.phone || "",
      email: nextOfKin.email || "",
      address: nextOfKin.address || "",
      city: nextOfKin.city || "",
      state: nextOfKin.state || "",
      postalCode: nextOfKin.postalCode || "",
      country: nextOfKin.country || "",
      isEmergencyContact: nextOfKin.isEmergencyContact || false,
    });
    setEditingId(nextOfKin.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this next of kin?")) {
      try {
        await nextOfKinAPI.deleteNextOfKin(id);
        await fetchNextOfKins();
      } catch (error) {
        console.error("Error deleting next of kin:", error);
      }
    }
  };

  const handleSetEmergencyContact = async (id) => {
    try {
      await nextOfKinAPI.setEmergencyContact(id);
      await fetchNextOfKins();
    } catch (error) {
      console.error("Error setting emergency contact:", error);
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
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-medium text-gray-900">
            Next of Kin Information
          </h3>
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Add Next of Kin
          </button>
        </div>

        {/* Form */}
        {showForm && (
          <div className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-md font-medium text-gray-900">
                {editingId ? "Edit Next of Kin" : "Add New Next of Kin"}
              </h4>
              <button
                onClick={resetForm}
                className="text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Full Name *
                  </label>
                  <Input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Relationship *
                  </label>
                  <Input
                    type="text"
                    name="relationship"
                    value={formData.relationship}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g., Spouse, Parent, Sibling"
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Phone Number
                  </label>
                  <Input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Email Address
                  </label>
                  <Input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Address
                </label>
                <Input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    City
                  </label>
                  <Input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    State
                  </label>
                  <Input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Postal Code
                  </label>
                  <Input
                    type="text"
                    name="postalCode"
                    value={formData.postalCode}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Country
                  </label>
                  <Input
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
              
              <div className="flex items-center">
                <Input
                  type="checkbox"
                  name="isEmergencyContact"
                  checked={formData.isEmergencyContact}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label className="ml-2 block text-sm text-gray-900">
                  Set as Emergency Contact
                </label>
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? (
                    <LoadingSpinner size="sm" />
                  ) : (
                    <CheckIcon className="h-4 w-4 mr-2" />
                  )}
                  {saving ? "Saving..." : editingId ? "Update" : "Add Next of Kin"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Table */}
        {nextOfKins.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name & Relationship
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Address
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Emergency
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {nextOfKins.map((nextOfKin) => (
                  <tr key={nextOfKin.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {nextOfKin.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {nextOfKin.relationship}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {nextOfKin.phone && (
                          <div>{nextOfKin.phone}</div>
                        )}
                        {nextOfKin.email && (
                          <div className="text-gray-500">{nextOfKin.email}</div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {nextOfKin.address && (
                          <div>{nextOfKin.address}</div>
                        )}
                        {(nextOfKin.city || nextOfKin.state || nextOfKin.postalCode) && (
                          <div className="text-gray-500">
                            {[nextOfKin.city, nextOfKin.state, nextOfKin.postalCode]
                              .filter(Boolean)
                              .join(", ")}
                          </div>
                        )}
                        {nextOfKin.country && (
                          <div className="text-gray-500">{nextOfKin.country}</div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {nextOfKin.isEmergencyContact ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          <ExclamationTriangleIcon className="h-3 w-3 mr-1" />
                          Emergency Contact
                        </span>
                      ) : (
                        <button
                          onClick={() => handleSetEmergencyContact(nextOfKin.id)}
                          className="text-sm text-blue-600 hover:text-blue-900"
                        >
                          Set as Emergency
                        </button>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(nextOfKin)}
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(nextOfKin.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="text-gray-500">
              No next of kin records found. Click "Add Next of Kin" to add one.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NextOfKin;
