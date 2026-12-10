import React, { useState, useRef, useEffect, useCallback } from "react";
import { MicrophoneIcon } from "@heroicons/react/24/outline";
import useSpeechRecognition from "../../hooks/useSpeechRecognition";

const Input = ({
  label,
  name,
  type = "text",
  error,
  className = "",
  required = false,
  icon,
  iconPosition = "left",
  helperText,
  variant = "default",
  enableVoiceInput = true, // Enable voice input by default for text inputs
  ...props
}) => {
  // Extract value and onChange from props (they might be in props)
  const { value, onChange } = props;
  const variants = {
    default: "border-gray-300 focus:border-primary-500 focus:ring-primary-500",
    error: "border-red-300 text-red-900 placeholder-red-300 focus:border-red-500 focus:ring-red-500",
    success: "border-green-300 text-green-900 focus:border-green-500 focus:ring-green-500",
  };

  const inputVariant = error ? variants.error : variants.default;
  const iconClasses = iconPosition === "left" ? "pl-10" : "pr-10";
  const inputRef = useRef(null);
  
  // Determine if voice input should be enabled (only for text-like inputs)
  const shouldEnableVoice = enableVoiceInput && 
    (type === "text" || type === "email" || type === "search" || type === "tel" || !type) &&
    typeof window !== "undefined" &&
    (window.SpeechRecognition || window.webkitSpeechRecognition);

  // Handle transcript from speech recognition
  const handleTranscript = useCallback((fullTranscript, finalTranscript) => {
    if (finalTranscript && onChange) {
      // Get current value from input element or props
      const currentValue = inputRef.current?.value || value || '';
      const newValue = currentValue ? `${currentValue} ${finalTranscript.trim()}` : finalTranscript.trim();
      
      // Create a synthetic event to match the expected onChange signature
      const syntheticEvent = {
        target: {
          name: name,
          value: newValue,
        },
      };
      onChange(syntheticEvent);
      
      // Also update the input directly if ref exists
      if (inputRef.current) {
        inputRef.current.value = newValue;
      }
    }
  }, [onChange, name, value]);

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

  // Disable input when listening
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.disabled = isListening || props.disabled;
    }
  }, [isListening, props.disabled]);

  // Calculate padding for right side (icon or mic button)
  const rightPadding = shouldEnableVoice ? "pr-10" : icon && iconPosition === "right" ? "pr-10" : "";

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={name}
          className="block text-sm font-semibold text-gray-700 mb-2"
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      {isListening && shouldEnableVoice && (
        <div className="mb-1 flex items-center space-x-2 text-red-600 text-xs">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-75"></div>
            <MicrophoneIcon className="h-3 w-3 relative" />
          </div>
          <span className="font-medium">Listening...</span>
        </div>
      )}
      <div className="relative">
        {icon && iconPosition === "left" && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <div className="text-gray-400 h-5 w-5">{icon}</div>
          </div>
        )}
        <input
          ref={inputRef}
          type={type}
          name={name}
          id={name}
          className={`${type === "checkbox" ? "h-4 w-4 rounded" : "block w-full rounded-lg"} shadow-sm sm:text-sm transition-all duration-200 ${type !== "checkbox" ? iconClasses : ""} ${type !== "checkbox" ? rightPadding : ""} ${inputVariant} focus:ring-2 focus:ring-offset-0 ${isListening ? "bg-red-50" : ""}`}
          {...props}
        />
        {shouldEnableVoice && (
          <button
            type="button"
            onClick={toggleListening}
            disabled={props.disabled}
            className={`absolute inset-y-0 right-0 pr-3 flex items-center ${
              isListening
                ? "text-red-600 hover:text-red-700"
                : "text-gray-400 hover:text-gray-600"
            } disabled:opacity-50 disabled:cursor-not-allowed transition-colors`}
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
        {icon && iconPosition === "right" && !shouldEnableVoice && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <div className="text-gray-400 h-5 w-5">{icon}</div>
          </div>
        )}
      </div>
      {error && (
        <p className="mt-2 text-sm text-red-600 flex items-center" id={`${name}-error`}>
          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
      {helperText && !error && (
        <p className="mt-2 text-sm text-gray-500" id={`${name}-helper`}>
          {helperText}
        </p>
      )}
    </div>
  );
};

export default Input;
