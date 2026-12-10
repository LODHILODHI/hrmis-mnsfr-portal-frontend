import React, { useMemo, useRef, useCallback } from 'react';
import ReactQuill from 'react-quill';
import { MicrophoneIcon } from '@heroicons/react/24/outline';
import 'react-quill/dist/quill.snow.css';
import './rich-text-editor.css';
import useSpeechRecognition from '../../hooks/useSpeechRecognition';

const RichTextEditor = ({ 
  value, 
  onChange, 
  placeholder = "Enter content...", 
  error = null,
  label = null,
  required = false,
  height = "200px",
  enableVoiceInput = true
}) => {
  const modules = useMemo(() => ({
    toolbar: [
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'indent': '-1'}, { 'indent': '+1' }],
      [{ 'align': [] }],
      ['link', 'image'],
      ['clean']
    ],
  }), []);

  const formats = [
    'header', 'font', 'size',
    'bold', 'italic', 'underline', 'strike', 'blockquote',
    'list', 'bullet', 'indent',
    'link', 'image', 'color', 'background',
    'align'
  ];

  // Check if voice input should be enabled
  const shouldEnableVoice = enableVoiceInput &&
    typeof window !== "undefined" &&
    (window.SpeechRecognition || window.webkitSpeechRecognition);

  // Handle transcript from speech recognition
  const handleTranscript = useCallback((fullTranscript, finalTranscript) => {
    if (finalTranscript && onChange) {
      // Get current value (strip HTML tags for text comparison)
      const currentText = value ? value.replace(/<[^>]*>/g, '') : '';
      const newText = currentText ? `${currentText} ${finalTranscript.trim()}` : finalTranscript.trim();
      
      // For ReactQuill, we need to append HTML. Get current HTML and append text
      const currentHtml = value || '';
      const newValue = currentHtml 
        ? `${currentHtml} ${finalTranscript.trim()}` 
        : `<p>${finalTranscript.trim()}</p>`;
      
      // Update via onChange - ReactQuill will handle the update
      onChange(newValue);
    }
  }, [onChange, value]);

  // Initialize speech recognition
  const {
    isListening,
    isSupported: isSpeechSupported,
    toggleListening,
  } = useSpeechRecognition({
    onTranscript: handleTranscript,
    lang: "en-US",
    continuous: true,
    interimResults: true,
  });

  return (
    <div className="space-y-2 py-3">
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      {isListening && shouldEnableVoice && (
        <div className="mb-2 flex items-center space-x-2 text-red-600 text-xs">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-75"></div>
            <MicrophoneIcon className="h-3 w-3 relative" />
          </div>
          <span className="font-medium">Listening...</span>
        </div>
      )}
      <div className={`relative ${error ? 'rich-text-editor-error' : ''}`}>
        <ReactQuill
          theme="snow"
          value={value}
          onChange={onChange}
          modules={modules}
          formats={formats}
          placeholder={placeholder}
          readOnly={isListening}
          style={{ 
            height: height,
            border: 'none'
          }}
        />
        {shouldEnableVoice && (
          <button
            type="button"
            onClick={toggleListening}
            className={`absolute top-2 right-2 z-10 ${
              isListening
                ? "text-red-600 hover:text-red-700"
                : "text-gray-400 hover:text-gray-600"
            } transition-colors bg-white rounded-full p-1.5 shadow-sm`}
            aria-label={isListening ? "Stop listening" : "Start voice input"}
            title={isListening ? "Stop listening" : "Click to speak"}
          >
            {isListening ? (
              <div className="relative">
                <div className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-75"></div>
                <MicrophoneIcon className="h-5 w-5 relative" />
              </div>
            ) : (
              <MicrophoneIcon className="h-5 w-5" />
            )}
          </button>
        )}
      </div>
      
      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  );
};

export default RichTextEditor;
