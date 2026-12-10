import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "react-hot-toast";
import { UserIcon, EnvelopeIcon, PhoneIcon, MapPinIcon, CalendarIcon, AcademicCapIcon, BriefcaseIcon, BuildingOfficeIcon, PhotoIcon } from "@heroicons/react/24/outline";
import { fetchEmployeeProfile, updateEmployeeProfile } from "../../store/slices/employeeSlice";
import FileUpload from "../../components/shared/FileUpload";
import { Input, TextArea } from "../../components/shared";

const EmployeeProfile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { profile, loading, error } = useSelector((state) => state.employee);
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyContactRelationship: '',
    emergencyContactAddress: ''
  });
  const [showImageUpload, setShowImageUpload] = useState(false);

  // Debug logging
  console.log("Current profile:", profile);
  console.log("Current profileData:", profileData);

  // Fetch profile data on component mount
  useEffect(() => {
    if (!profile) {
      dispatch(fetchEmployeeProfile());
    }
  }, [dispatch, profile]);

  // Update profile data when profile is loaded
  useEffect(() => {
    if (profile) {
      console.log("Profile data in useEffect:", profile);
      setProfileData({
        firstName: profile.firstName || user?.firstName || '',
        lastName: profile.lastName || user?.lastName || '',
        email: profile.email || user?.email || '',
        phone: profile.phone || '',
        address: profile.address || '',
        emergencyContactName: profile.emergencyContactName || '',
        emergencyContactPhone: profile.emergencyContactPhone || '',
        emergencyContactRelationship: profile.emergencyContactRelationship || '',
        emergencyContactAddress: profile.emergencyContactAddress || ''
      });
    }
  }, [profile, user]);

  const handleInputChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value
    });
  };

  const handleImageUploadComplete = async (uploadedFiles) => {
    if (uploadedFiles && uploadedFiles.length > 0) {
      const uploadedFile = uploadedFiles[0];
      
      try {
        // Update the employee's profile picture in the database
        const { employeeSelfServiceAPI } = await import('../../api/employeeSelfService');
        
        // Use the DMS URL from the uploaded file
        const profilePictureUrl = uploadedFile.url || uploadedFile.dmsUrl;
        
        await employeeSelfServiceAPI.updateMyProfile({
          profilePicture: profilePictureUrl
        });
        
        // Refresh profile data
        dispatch(fetchEmployeeProfile());
        
        toast.success('Profile picture uploaded and updated successfully!');
        setShowImageUpload(false);
      } catch (error) {
        console.error('Error updating profile picture:', error);
        toast.error('Failed to update profile picture');
      }
    }
  };

  const handleImageUploadError = (error) => {
    console.error('Profile picture upload error:', error);
    toast.error('Failed to upload profile picture');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await dispatch(updateEmployeeProfile(profileData)).unwrap();
      toast.success('Profile updated successfully');
      setIsEditing(false);
    } catch (error) {
      toast.error(error || 'Failed to update profile');
    }
  };

  const handleCancel = () => {
    if (profile) {
      setProfileData({
        firstName: profile.firstName || user?.firstName || '',
        lastName: profile.lastName || user?.lastName || '',
        email: profile.email || user?.email || '',
        phone: profile.phone || '',
        address: profile.address || '',
        emergencyContactName: profile.emergencyContactName || '',
        emergencyContactPhone: profile.emergencyContactPhone || '',
        emergencyContactRelationship: profile.emergencyContactRelationship || '',
        emergencyContactAddress: profile.emergencyContactAddress || ''
      });
    }
    setIsEditing(false);
    setShowImageUpload(false);
  };

  // Show loading state
  if (loading && !profile) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="ml-2 text-gray-500">Loading profile...</p>
      </div>
    );
  }

  // Show error state
  if (error && !profile) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 mb-4">Error loading profile: {error}</p>
        <button
          onClick={() => dispatch(fetchEmployeeProfile())}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
            <p className="text-gray-600">View and update your personal information</p>
            {profile && (
              <div className="text-sm text-gray-500 mt-1 space-y-1">
                <p>Employee ID: {profile.employeeId} | Department: {profile.department?.name}</p>
                <p>Position: {profile.position} | Employment: {profile.employmentType} ({profile.employmentStatus})</p>
                {profile.hireDate && (
                  <p>Hire Date: {new Date(profile.hireDate).toLocaleDateString()}</p>
                )}
                {console.log("Profile in header:", profile)}
              </div>
            )}
          </div>
          <div className="flex space-x-3">
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200"
              >
                Edit Profile
              </button>
            ) : (
              <>
                <button
                  onClick={handleCancel}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Profile Picture and Basic Info */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-start space-x-6">
          <div className="flex-shrink-0 relative">
            {profile?.profilePicture ? (
              <img
                src={profile.profilePicture}
                alt={`${profile.firstName} ${profile.lastName}`}
                className="w-32 h-32 rounded-full object-cover border-4 border-gray-200"
              />
            ) : (
              <div className="w-32 h-32 bg-gray-200 rounded-full flex items-center justify-center">
                <UserIcon className="h-16 w-16 text-gray-400" />
              </div>
            )}
            
            {isEditing && (
              <div className="mt-3">
                {!showImageUpload ? (
                  <button
                    type="button"
                    onClick={() => setShowImageUpload(true)}
                    className="flex items-center justify-center w-full px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    <PhotoIcon className="h-4 w-4 mr-2" />
                    Upload Photo
                  </button>
                ) : (
                  <div className="space-y-4">
                    <FileUpload
                      multiple={false}
                      accept="image/*"
                      maxSize={5 * 1024 * 1024} // 5MB for images
                      documentType="profile_picture"
                      description="Employee profile picture"
                      onUploadComplete={handleImageUploadComplete}
                      onUploadError={handleImageUploadError}
                      uploadButtonText="Upload Profile Picture"
                      dragDropText="Drag and drop an image here, or click to select"
                    />
                    <button
                      type="button"
                      onClick={() => setShowImageUpload(false)}
                      className="text-sm text-gray-500 hover:text-gray-700"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Personal Information</h2>
            {profile && (
              <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Date of Birth:</span> {profile.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString() : 'Not provided'}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Gender:</span> {profile.gender ? profile.gender.charAt(0).toUpperCase() + profile.gender.slice(1) : 'Not provided'}
                </p>
                {profile.maritalStatus && (
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Marital Status:</span> {profile.maritalStatus}
                  </p>
                )}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                {isEditing ? (
                  <Input
                    label="First Name"
                    name="firstName"
                    type="text"
                    value={profileData.firstName}
                    onChange={handleInputChange}
                  />
                ) : (
                  <>
                    <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                    <p className="text-gray-900">{profileData.firstName || 'No data'}</p>
                  </>
                )}
              </div>
              <div>
                {isEditing ? (
                  <Input
                    label="Last Name"
                    name="lastName"
                    type="text"
                    value={profileData.lastName}
                    onChange={handleInputChange}
                  />
                ) : (
                  <>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                    <p className="text-gray-900">{profileData.lastName}</p>
                  </>
                )}
              </div>
              <div>
                {isEditing ? (
                  <Input
                    label="Email"
                    name="email"
                    type="email"
                    value={profileData.email}
                    onChange={handleInputChange}
                  />
                ) : (
                  <>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <p className="text-gray-900">{profileData.email}</p>
                  </>
                )}
              </div>
              <div>
                {isEditing ? (
                  <Input
                    label="Phone"
                    name="phone"
                    type="tel"
                    value={profileData.phone}
                    onChange={handleInputChange}
                  />
                ) : (
                  <>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                    <p className="text-gray-900">{profileData.phone}</p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contact Information */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h2>
        <div className="grid grid-cols-1 gap-4">
          <div>
            {isEditing ? (
              <TextArea
                label="Address"
                name="address"
                value={profileData.address}
                onChange={handleInputChange}
                rows={3}
                placeholder="Enter your current address"
              />
            ) : (
              <>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <p className="text-gray-900">{profileData.address || 'Not provided'}</p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Emergency Contact */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Emergency Contact</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            {isEditing ? (
              <Input
                label="Contact Name"
                name="emergencyContactName"
                type="text"
                value={profileData.emergencyContactName}
                onChange={handleInputChange}
                placeholder="Full name of emergency contact"
              />
            ) : (
              <>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact Name</label>
                <p className="text-gray-900">{profileData.emergencyContactName || 'Not provided'}</p>
              </>
            )}
          </div>
          <div>
            {isEditing ? (
              <Input
                label="Phone Number"
                name="emergencyContactPhone"
                type="tel"
                value={profileData.emergencyContactPhone}
                onChange={handleInputChange}
                placeholder="Emergency contact phone number"
              />
            ) : (
              <>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <p className="text-gray-900">{profileData.emergencyContactPhone || 'Not provided'}</p>
              </>
            )}
          </div>
          <div>
            {isEditing ? (
              <Input
                label="Relationship"
                name="emergencyContactRelationship"
                type="text"
                value={profileData.emergencyContactRelationship}
                onChange={handleInputChange}
                placeholder="e.g., Spouse, Parent, Sibling"
              />
            ) : (
              <>
                <label className="block text-sm font-medium text-gray-700 mb-1">Relationship</label>
                <p className="text-gray-900">{profileData.emergencyContactRelationship || 'Not provided'}</p>
              </>
            )}
          </div>
          <div>
            {isEditing ? (
              <TextArea
                label="Address"
                name="emergencyContactAddress"
                value={profileData.emergencyContactAddress}
                onChange={handleInputChange}
                rows={2}
                placeholder="Emergency contact address"
              />
            ) : (
              <>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <p className="text-gray-900">{profileData.emergencyContactAddress || 'Not provided'}</p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Read-only Professional Information */}
      {profile && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Professional Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">
                <span className="font-medium">Employee ID:</span> {profile.employeeId}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium">Position:</span> {profile.position}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium">Department:</span> {profile.department?.name}
              </p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">
                <span className="font-medium">Employment Type:</span> {profile.employmentType}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium">Status:</span> {profile.employmentStatus}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium">Hire Date:</span> {profile.hireDate ? new Date(profile.hireDate).toLocaleDateString() : 'Not available'}
              </p>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-3">
            * Professional information is managed by HR and cannot be edited here.
          </p>
        </div>
      )}
    </div>
  );
};

export default EmployeeProfile;

