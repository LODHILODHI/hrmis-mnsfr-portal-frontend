import { useState, useEffect, useRef, useCallback } from 'react';
import { toast } from 'react-hot-toast';

/**
 * Custom hook for speech recognition
 * @param {Object} options - Configuration options
 * @param {Function} options.onTranscript - Callback when transcript is received
 * @param {string} options.lang - Language code (default: 'en-US')
 * @param {boolean} options.continuous - Continuous listening (default: true)
 * @param {boolean} options.interimResults - Show interim results (default: true)
 * @param {boolean} options.autoStart - Auto start on mount (default: false)
 * @returns {Object} - Speech recognition state and controls
 */
const useSpeechRecognition = ({
  onTranscript,
  lang = 'en-US',
  continuous = true,
  interimResults = true,
  autoStart = false,
} = {}) => {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [error, setError] = useState(null);
  const recognitionRef = useRef(null);
  const transcriptRef = useRef('');

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    setIsSupported(true);
    const recognition = new SpeechRecognition();
    recognition.continuous = continuous;
    recognition.interimResults = interimResults;
    recognition.lang = lang;

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimTranscript += transcript;
        }
      }

      // Update transcript ref
      if (finalTranscript) {
        transcriptRef.current += finalTranscript;
      }

      // Call callback with transcript
      if (onTranscript) {
        const fullTranscript = transcriptRef.current.trim() + (interimTranscript ? ' ' + interimTranscript : '');
        onTranscript(fullTranscript, finalTranscript, interimTranscript);
      }
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
      setError(event.error);

      let errorMessage = 'Speech recognition error occurred.';
      switch (event.error) {
        case 'no-speech':
          errorMessage = 'No speech detected. Please try again.';
          break;
        case 'audio-capture':
          errorMessage = 'No microphone found. Please check your microphone.';
          toast.error('No microphone found');
          break;
        case 'not-allowed':
          errorMessage = 'Microphone permission denied.';
          toast.error('Microphone permission denied. Please allow microphone access.');
          break;
        case 'network':
          errorMessage = 'Network error. Please check your connection.';
          toast.error('Network error');
          break;
        case 'aborted':
          // User stopped, don't show error
          return;
        default:
          if (event.error !== 'no-speech') {
            errorMessage = `Speech recognition error: ${event.error}`;
            toast.error(errorMessage);
          }
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      transcriptRef.current = '';
    };

    recognitionRef.current = recognition;

    // Cleanup
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          // Ignore errors during cleanup
        }
      }
    };
  }, [lang, continuous, interimResults, onTranscript]);

  const startListening = useCallback(() => {
    if (!recognitionRef.current) {
      toast.error('Speech recognition is not supported in your browser');
      return;
    }

    if (isListening) {
      return; // Already listening
    }

    try {
      transcriptRef.current = '';
      setError(null);
      recognitionRef.current.start();
      setIsListening(true);
    } catch (error) {
      console.error('Error starting speech recognition:', error);
      setIsListening(false);
      if (error.message && error.message.includes('already started')) {
        // Recognition is already running, just update state
        setIsListening(true);
      } else {
        toast.error('Failed to start voice recognition');
      }
    }
  }, [isListening]);

  // Auto start if enabled
  useEffect(() => {
    if (autoStart && recognitionRef.current && !isListening) {
      startListening();
    }
  }, [autoStart, startListening, isListening]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      try {
        recognitionRef.current.stop();
        setIsListening(false);
        transcriptRef.current = '';
      } catch (error) {
        console.error('Error stopping speech recognition:', error);
        setIsListening(false);
      }
    }
  }, [isListening]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  const resetTranscript = useCallback(() => {
    transcriptRef.current = '';
  }, []);

  return {
    isListening,
    isSupported,
    error,
    startListening,
    stopListening,
    toggleListening,
    resetTranscript,
  };
};

export default useSpeechRecognition;

