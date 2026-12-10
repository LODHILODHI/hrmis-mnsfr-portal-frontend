import React, { useState, useRef, useEffect, useCallback, forwardRef } from "react";
import { MicrophoneIcon } from "@heroicons/react/24/outline";
import useSpeechRecognition from "../../hooks/useSpeechRecognition";

const TextArea = forwardRef(({
  label,
  name,
  error,
  className = "",
  rows = 3,
  required = false,
  enableVoiceInput = true, // Enable voice input by default
  ...props
}, ref) => {
  // Extract value and onChange from props (they might be in props)
  const { value, onChange } = props;
  const textareaRef = useRef(null);
  
  // Use forwarded ref or internal ref
  const inputRef = ref || textareaRef;
  
  // Check if voice input should be enabled
  const shouldEnableVoice = enableVoiceInput &&
    typeof window !== "undefined" &&
    (window.SpeechRecognition || window.webkitSpeechRecognition);

  // Handle transcript from speech recognition
  const handleTranscript = useCallback((fullTranscript, finalTranscript) => {
    if (finalTranscript && onChange) {
      // Get current value from textarea element or props
      const currentValue = inputRef?.current?.value || value || '';
      const newValue = currentValue ? `${currentValue} ${finalTranscript.trim()}` : finalTranscript.trim();
      
      // Create a synthetic event to match the expected onChange signature
      const syntheticEvent = {
        target: {
          name: name,
          value: newValue,
        },
      };
      onChange(syntheticEvent);
      
      // Also update the textarea directly if ref exists
      if (inputRef?.current) {
        inputRef.current.value = newValue;
      }
    }
  }, [onChange, name, value, inputRef]);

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

  // Disable textarea when listening
  useEffect(() => {
    if (inputRef && inputRef.current) {
      inputRef.current.disabled = isListening || props.disabled;
    }
  }, [isListening, props.disabled, inputRef]);

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={name}
          className="block text-sm font-medium text-gray-700 mb-1"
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
        <textarea
          ref={inputRef}
          id={name}
          name={name}
          rows={rows}
          className={`block w-full rounded-md shadow-sm sm:text-sm pr-10 ${
            error
              ? "border-red-300 text-red-900 placeholder-red-300 focus:border-red-500 focus:ring-red-500"
              : "border-gray-300 focus:border-primary-500 focus:ring-primary-500"
          } ${isListening ? "bg-red-50" : ""}`}
          {...props}
        />
        {shouldEnableVoice && (
          <button
            type="button"
            onClick={toggleListening}
            disabled={props.disabled}
            className={`absolute top-2 right-2 ${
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
      </div>
      {error && (
        <p className="mt-1 text-sm text-red-600" id={`${name}-error`}>
          {error}
        </p>
      )}
    </div>
  );
});

TextArea.displayName = 'TextArea';

export default TextArea;
