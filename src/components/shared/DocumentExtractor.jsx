import React, { useState, useEffect } from 'react';
import {
  DocumentArrowUpIcon,
  SparklesIcon,
  XMarkIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';
import { templateAPI } from '../../api/templates';
import { toast } from 'react-hot-toast';
import LoadingSpinner from './LoadingSpinner';

const DocumentExtractor = ({
  onExtractionComplete,
  onExtractionError,
  templateId = null,
  allowedFileTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/bmp', 'image/webp', 'application/pdf'],
  maxFileSize = 500 * 1024 * 1024, // 500MB
  className = '',
  showPreview = true,
  autoExtract = false,
}) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState(templateId);
  const [availableTemplates, setAvailableTemplates] = useState([]);
  const [extractedData, setExtractedData] = useState(null);
  const [rawText, setRawText] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = React.useRef(null);

  // Load templates if templateId is not provided
  useEffect(() => {
    if (!templateId && availableTemplates.length === 0) {
      // Note: DMS doesn't have a list endpoint, so templates should be configured
      // For now, we'll show a message that template ID is required
      setIsLoadingTemplates(false);
    }
  }, [templateId, availableTemplates.length]);

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!allowedFileTypes.includes(file.type)) {
      toast.error(`File type ${file.type} is not allowed. Allowed types: ${allowedFileTypes.join(', ')}`);
      return;
    }

    // Validate file size
    if (file.size > maxFileSize) {
      toast.error(`File is too large. Maximum size is ${(maxFileSize / (1024 * 1024)).toFixed(0)}MB`);
      return;
    }

    setSelectedFile(file);
    setExtractedData(null);
    setRawText('');
    setError(null);
  };

  const handleExtract = async () => {
    if (!selectedFile) {
      toast.error('Please select a document first');
      return;
    }

    if (!selectedTemplateId) {
      toast.error('Please select a template');
      return;
    }

    setIsExtracting(true);
    setError(null);
    setExtractedData(null);
    setRawText('');

    try {
      const response = await templateAPI.extractData(selectedFile, selectedTemplateId);
      
      if (response.data.status === 'success') {
        const data = response.data.data;
        setExtractedData(data.extractedData || {});
        setRawText(data.rawText || '');
        
        toast.success('Data extracted successfully');
        
        if (onExtractionComplete) {
          onExtractionComplete({
            extractedData: data.extractedData,
            rawText: data.rawText,
            template: data.template,
            document: data.document,
          });
        }
      } else {
        throw new Error(response.data.message || 'Failed to extract data');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to extract data from document';
      setError(errorMessage);
      toast.error(errorMessage);
      
      if (onExtractionError) {
        onExtractionError(error);
      }
    } finally {
      setIsExtracting(false);
    }
  };

  // Auto-extract if enabled (moved after handleExtract definition)
  useEffect(() => {
    if (autoExtract && selectedFile && selectedTemplateId) {
      handleExtract();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoExtract, selectedFile, selectedTemplateId]);

  const handleClear = () => {
    setSelectedFile(null);
    setExtractedData(null);
    setRawText('');
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAcceptData = () => {
    if (onExtractionComplete && extractedData) {
      onExtractionComplete({
        extractedData,
        rawText,
        accepted: true,
      });
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* File Selection */}
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-primary-400 transition-colors">
        <div className="text-center">
          <DocumentArrowUpIcon className="mx-auto h-12 w-12 text-gray-400" />
          <div className="mt-4">
            <label
              htmlFor="document-file"
              className="cursor-pointer inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              Select Document
            </label>
            <input
              ref={fileInputRef}
              id="document-file"
              type="file"
              className="hidden"
              accept={allowedFileTypes.join(',')}
              onChange={handleFileSelect}
              disabled={isExtracting}
            />
          </div>
          <p className="mt-2 text-sm text-gray-500">
            {allowedFileTypes.map(type => type.split('/')[1]).join(', ').toUpperCase()} up to {(maxFileSize / (1024 * 1024)).toFixed(0)}MB
          </p>
        </div>

        {selectedFile && (
          <div className="mt-4 p-3 bg-gray-50 rounded-md flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <DocumentArrowUpIcon className="h-5 w-5 text-gray-400" />
              <span className="text-sm text-gray-700">{selectedFile.name}</span>
              <span className="text-xs text-gray-500">
                ({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
              </span>
            </div>
            <button
              onClick={handleClear}
              className="text-gray-400 hover:text-gray-600"
              disabled={isExtracting}
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>

      {/* Template Selection */}
      {!templateId && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Template
          </label>
          <input
            type="number"
            value={selectedTemplateId || ''}
            onChange={(e) => setSelectedTemplateId(e.target.value ? parseInt(e.target.value) : null)}
            placeholder="Enter Template ID"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            disabled={isExtracting}
          />
          <p className="mt-1 text-xs text-gray-500">
            Enter the template ID to use for extraction
          </p>
        </div>
      )}

      {/* Extract Button */}
      {selectedFile && selectedTemplateId && (
        <div className="flex justify-center">
          <button
            onClick={handleExtract}
            disabled={isExtracting || !selectedFile || !selectedTemplateId}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isExtracting ? (
              <>
                <ArrowPathIcon className="animate-spin -ml-1 mr-2 h-5 w-5" />
                Extracting...
              </>
            ) : (
              <>
                <SparklesIcon className="-ml-1 mr-2 h-5 w-5" />
                Extract Data
              </>
            )}
          </button>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="rounded-md bg-red-50 p-4">
          <div className="flex">
            <ExclamationCircleIcon className="h-5 w-5 text-red-400" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Extraction Error</h3>
              <div className="mt-2 text-sm text-red-700">{error}</div>
            </div>
          </div>
        </div>
      )}

      {/* Extracted Data Display */}
      {extractedData && Object.keys(extractedData).length > 0 && (
        <div className="mt-4 space-y-4">
          <div className="rounded-md bg-green-50 p-4">
            <div className="flex">
              <CheckCircleIcon className="h-5 w-5 text-green-400" />
              <div className="ml-3">
                <h3 className="text-sm font-medium text-green-800">Data Extracted Successfully</h3>
                <p className="mt-1 text-sm text-green-700">
                  Review the extracted data below and accept to use it.
                </p>
              </div>
            </div>
          </div>

          {showPreview && (
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h4 className="text-sm font-medium text-gray-900 mb-3">Extracted Data</h4>
              <div className="space-y-2">
                {Object.entries(extractedData).map(([key, value]) => (
                  <div key={key} className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-sm font-medium text-gray-700 capitalize">
                      {key.replace(/_/g, ' ')}:
                    </span>
                    <span className="text-sm text-gray-900">{String(value || 'N/A')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {rawText && showPreview && (
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h4 className="text-sm font-medium text-gray-900 mb-3">Raw Text</h4>
              <div className="text-sm text-gray-700 max-h-40 overflow-y-auto">
                {rawText}
              </div>
            </div>
          )}

          <div className="flex justify-end space-x-3">
            <button
              onClick={handleClear}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Clear
            </button>
            <button
              onClick={handleAcceptData}
              className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-green-600 hover:bg-green-700"
            >
              Accept Data
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentExtractor;
