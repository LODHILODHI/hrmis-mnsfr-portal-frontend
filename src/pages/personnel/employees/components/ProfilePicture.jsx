import React, { useState } from "react";
import { UserIcon, PhotoIcon } from "@heroicons/react/24/outline";
import FileUpload from "../../../../components/shared/FileUpload";
import { toast } from "react-hot-toast";

const ProfilePicture = ({ employee, onProfilePictureUpdate }) => {
  const [showUpload, setShowUpload] = useState(false);

  const handleUploadComplete = async (uploadedFiles) => {
    if (uploadedFiles && uploadedFiles.length > 0) {
      const uploadedFile = uploadedFiles[0];
      
      try {
        // Update the employee's profile picture in the database
        const { employeeAPI } = await import('../../../../api/employees');
        
        // Use the correct URL format for profile picture
        const profilePictureUrl = uploadedFile.url || uploadedFile.dmsUrl;
        
        await employeeAPI.updateEmployee(employee.id, {
          profilePicture: profilePictureUrl
        });
        
        // Call the parent callback to refresh employee data
        if (onProfilePictureUpdate) {
          onProfilePictureUpdate();
        }
        
        toast.success('Profile picture uploaded and updated successfully!');
        setShowUpload(false);
      } catch (error) {
        console.error('Error updating profile picture:', error);
        toast.error('Failed to update profile picture');
      }
    }
  };

  const handleUploadError = (error) => {
    console.error('Profile picture upload error:', error);
    toast.error('Failed to upload profile picture');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Profile Picture
        </h3>
        
        <div className="flex items-center space-x-6">
          <div className="flex-shrink-0">
            {employee.profilePicture ? (
              <img
                className="h-32 w-32 rounded-full object-cover"
                src={employee.profilePicture}
                alt={`${employee.firstName} ${employee.lastName}`}
              />
            ) : (
              <div className="h-32 w-32 rounded-full bg-gray-300 flex items-center justify-center">
                <UserIcon className="h-16 w-16 text-gray-400" />
              </div>
            )}
          </div>
          <div>
            <h4 className="text-lg font-medium text-gray-900">
              {employee.firstName} {employee.lastName}
            </h4>
            <p className="text-sm text-gray-500">
              {employee.position || "No position specified"}
            </p>
            <p className="text-sm text-gray-500">
              {employee.department?.name || "No department assigned"}
            </p>
          </div>
        </div>
        
        <div className="mt-6">
          {!showUpload ? (
            <button 
              onClick={() => setShowUpload(true)}
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              <PhotoIcon className="h-4 w-4 mr-2" />
              Upload New Photo
            </button>
          ) : (
            <div className="space-y-4">
              <FileUpload
                multiple={false}
                accept="image/*"
                maxSize={5 * 1024 * 1024} // 5MB for images
                employeeId={employee.id}
                documentType="profile_picture"
                description="Employee profile picture"
                onUploadComplete={handleUploadComplete}
                onUploadError={handleUploadError}
                uploadButtonText="Upload Profile Picture"
                dragDropText="Drag and drop an image here, or click to select"
              />
              <button
                onClick={() => setShowUpload(false)}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePicture;
