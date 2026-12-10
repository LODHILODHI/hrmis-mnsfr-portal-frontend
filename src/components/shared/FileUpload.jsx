import React, { useState, useRef, useCallback } from 'react';
import { 
  CloudArrowUpIcon, 
  XMarkIcon, 
  DocumentIcon,
  PhotoIcon,
  ExclamationTriangleIcon 
} from '@heroicons/react/24/outline';
import { toast } from 'react-hot-toast';

const FileUpload = ({
  onFilesSelected,
  onUploadComplete,
  onUploadError,
  multiple = false,
  accept = '*/*',
  maxSize = 10 * 1024 * 1024, // 10MB
  maxFiles = 10,
  employeeId = null,
  documentType = 'other',
  description = '',
  className = '',
  disabled = false,
  showPreview = true,
  uploadButtonText = 'Upload Files',
  dragDropText = 'Drag and drop files here, or click to select',
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const fileInputRef = useRef(null);

  // File validation
  const validateFile = (file) => {
    // Check file size
    if (file.size > maxSize) {
      toast.error(`File ${file.name} is too large. Maximum size is ${maxSize / (1024 * 1024)}MB`);
      return false;
    }

    // Check file type if accept is specified
    if (accept !== '*/*') {
      const acceptedTypes = accept.split(',').map(type => type.trim());
      const fileType = file.type;
      const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
      
      const isAccepted = acceptedTypes.some(type => {
        if (type.startsWith('.')) {
          return fileExtension === type.toLowerCase();
        }
        return fileType === type || fileType.startsWith(type.replace('*', ''));
      });

      if (!isAccepted) {
        toast.error(`File type ${file.type} is not allowed`);
        return false;
      }
    }

    return true;
  };

  // Handle file selection
  const handleFileSelect = useCallback((files) => {
    const fileArray = Array.from(files);
    
    // Check max files limit
    if (multiple && fileArray.length > maxFiles) {
      toast.error(`Maximum ${maxFiles} files allowed`);
      return;
    }

    // Validate files
    const validFiles = fileArray.filter(validateFile);
    
    if (validFiles.length === 0) {
      return;
    }

    setSelectedFiles(prev => {
      if (multiple) {
        return [...prev, ...validFiles];
      } else {
        return [validFiles[0]];
      }
    });

    if (onFilesSelected) {
      onFilesSelected(validFiles);
    }
  }, [multiple, maxFiles, maxSize, accept, onFilesSelected]);

  // Handle drag and drop
  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = e.dataTransfer.files;
    handleFileSelect(files);
  }, [handleFileSelect]);

  // Handle file input change
  const handleFileInputChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      console.log('Files selected:', files.length);
      handleFileSelect(files);
    }
  };

  // Remove file
  const removeFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Upload files
  const uploadFiles = async () => {
    console.log('Upload button clicked, selectedFiles:', selectedFiles.length);
    
    if (selectedFiles.length === 0) {
      toast.error('Please select files to upload');
      return;
    }

    setUploading(true);
    console.log('Starting upload...');

    try {
      const { mediaAPI } = await import('../../api/media');
      
      console.log('Uploading files with options:', {
        employeeId,
        documentType,
        description: description || selectedFiles[0]?.name,
      });
      
      const uploadPromises = selectedFiles.map(file => 
        mediaAPI.uploadSingleFile(file, {
          employeeId,
          documentType,
          description: description || file.name,
        })
      );

      const results = await Promise.all(uploadPromises);
      console.log('Upload results:', results);
      
      // Extract uploaded files data - handle different response structures
      const uploadedFiles = results.map(result => {
        // Try different possible response structures
        return result.data?.data?.file || 
               result.data?.file || 
               result.data?.data || 
               result.data;
      }).filter(Boolean);
      
      console.log('Extracted uploaded files:', uploadedFiles);
      
      if (onUploadComplete) {
        onUploadComplete(uploadedFiles);
      }

      // Clear selected files
      setSelectedFiles([]);
      
      // Clear file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      
      toast.success(`Successfully uploaded ${uploadedFiles.length} file(s)`);
      
    } catch (error) {
      console.error('Upload error:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      
      const errorMessage = error.response?.data?.message || error.message || 'Failed to upload files';
      toast.error(errorMessage);
      
      if (onUploadError) {
        onUploadError(error);
      }
    } finally {
      setUploading(false);
    }
  };

  // Get file icon
  const getFileIcon = (file) => {
    if (file.type.startsWith('image/')) {
      return <PhotoIcon className="h-8 w-8 text-primary-500" />;
    }
    return <DocumentIcon className="h-8 w-8 text-gray-500" />;
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* File Upload Area */}
      <div
        className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
          isDragOver
            ? 'border-primary-400 bg-primary-50'
            : 'border-gray-300 hover:border-gray-400'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !disabled && fileInputRef.current?.click()}
      >
        <CloudArrowUpIcon className="mx-auto h-12 w-12 text-gray-400" />
        <p className="mt-2 text-sm text-gray-600">{dragDropText}</p>
        <p className="mt-1 text-xs text-gray-500">
          Maximum {maxFiles} files, {maxSize / (1024 * 1024)}MB each
        </p>
        
        <input
          ref={fileInputRef}
          type="file"
          multiple={multiple}
          accept={accept}
          onChange={handleFileInputChange}
          className="hidden"
          disabled={disabled}
        />
      </div>

      {/* Selected Files Preview */}
      {showPreview && selectedFiles.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-900">Selected Files:</h4>
          <div className="space-y-2">
            {selectedFiles.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  {getFileIcon(file)}
                  <div>
                    <p className="text-sm font-medium text-gray-900">{file.name}</p>
                    <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upload Button */}
      {selectedFiles.length > 0 && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={uploadFiles}
            disabled={uploading || disabled}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Uploading...
              </>
            ) : (
              uploadButtonText
            )}
          </button>
        </div>
      )}

      {/* Error Display */}
      {selectedFiles.some(file => file.size > maxSize) && (
        <div className="flex items-center space-x-2 text-red-600 text-sm">
          <ExclamationTriangleIcon className="h-4 w-4" />
          <span>Some files exceed the maximum size limit</span>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
