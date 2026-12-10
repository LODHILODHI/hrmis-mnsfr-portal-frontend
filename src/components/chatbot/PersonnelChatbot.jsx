import React, { useState, useEffect, useRef } from "react";
import {
  ChatBubbleLeftRightIcon,
  XMarkIcon,
  PaperAirplaneIcon,
  SparklesIcon,
  MicrophoneIcon,
} from "@heroicons/react/24/outline";
import { chatbotAPI } from "../../api";
import { Input } from "../shared";
import { toast } from "react-hot-toast";

const PersonnelChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hello! I'm MNFSR Assistant. How can I help you today?",
      timestamp: new Date(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [isSpeechSupported, setIsSpeechSupported] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const conversationHistory = useRef([]);
  const recognitionRef = useRef(null);

  // Check browser support for speech recognition and initialize
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        setIsSpeechSupported(true);
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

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

          // Update input with final transcript
          if (finalTranscript) {
            setInputMessage((prev) => (prev + finalTranscript).trim());
          }
        };

        recognition.onerror = (event) => {
          console.error('Speech recognition error:', event.error);
          setIsListening(false);
          
          let errorMessage = 'Speech recognition error occurred.';
          switch (event.error) {
            case 'no-speech':
              errorMessage = 'No speech detected. Please try again.';
              break;
            case 'audio-capture':
              errorMessage = 'No microphone found. Please check your microphone.';
              break;
            case 'not-allowed':
              errorMessage = 'Microphone permission denied. Please allow microphone access.';
              toast.error('Microphone permission denied');
              break;
            case 'network':
              errorMessage = 'Network error. Please check your connection.';
              break;
            default:
              errorMessage = `Speech recognition error: ${event.error}`;
          }
          
          if (event.error !== 'no-speech') {
            toast.error(errorMessage);
          }
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
      } else {
        setIsSpeechSupported(false);
      }
    }

    // Cleanup on unmount
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          // Ignore errors during cleanup
        }
      }
    };
  }, []);

  // Stop listening when chat is closed
  useEffect(() => {
    if (!isOpen && isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
        setIsListening(false);
      } catch (e) {
        // Ignore errors
      }
    }
  }, [isOpen, isListening]);

  // Load suggestions on mount
  useEffect(() => {
    if (isOpen) {
      loadSuggestions();
    }
  }, [isOpen]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const loadSuggestions = async () => {
    try {
      const response = await chatbotAPI.getSuggestions();
      if (response.data && response.data.suggestions) {
        setSuggestions(response.data.suggestions);
      }
    } catch (error) {
      console.error("Failed to load suggestions:", error);
    }
  };

  const sendMessage = async (messageText = null) => {
    const textToSend = messageText || inputMessage.trim();
    
    if (!textToSend) return;

    // Add user message to UI
    const userMessage = {
      role: "user",
      content: textToSend,
      timestamp: new Date(),
    };
    
    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    // Add to conversation history
    conversationHistory.current.push({
      role: "user",
      content: textToSend,
    });

    try {
      const response = await chatbotAPI.sendMessage(
        textToSend,
        conversationHistory.current
      );

      if (response.data && response.data.reply) {
        const assistantMessage = {
          role: "assistant",
          content: response.data.reply,
          timestamp: new Date(),
          context: response.data.context,
        };

        setMessages((prev) => [...prev, assistantMessage]);
        
        // Add to conversation history
        conversationHistory.current.push({
          role: "assistant",
          content: response.data.reply,
        });
      } else {
        throw new Error("Invalid response from chatbot");
      }
    } catch (error) {
      console.error("Chatbot error:", error);
      const errorMessage = {
        role: "assistant",
        content:
          error.response?.data?.message ||
          "Sorry, I'm having trouble processing your request. Please try again.",
        timestamp: new Date(),
        isError: true,
      };
      setMessages((prev) => [...prev, errorMessage]);
      toast.error("Failed to get response from chatbot");
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleSuggestionClick = (suggestion) => {
    sendMessage(suggestion);
  };

  const startListening = () => {
    if (!recognitionRef.current) {
      toast.error('Speech recognition is not supported in your browser');
      return;
    }

    try {
      recognitionRef.current.start();
      setIsListening(true);
      toast.success('Listening... Speak now', { duration: 2000 });
    } catch (error) {
      console.error('Error starting speech recognition:', error);
      setIsListening(false);
      if (error.message.includes('already started')) {
        // Recognition is already running, just update state
        setIsListening(true);
      } else {
        toast.error('Failed to start voice recognition');
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      try {
        recognitionRef.current.stop();
        setIsListening(false);
        toast.success('Stopped listening', { duration: 1500 });
      } catch (error) {
        console.error('Error stopping speech recognition:', error);
        setIsListening(false);
      }
    }
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: "assistant",
        content: "Hello! I'm MNFSR Assistant. How can I help you today?",
        timestamp: new Date(),
      },
    ]);
    conversationHistory.current = [];
  };

  return (
    <>
      {/* Chatbot Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 bg-primary-600 hover:bg-primary-700 text-white rounded-full p-4 shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center group"
          aria-label="Open MNFSR Assistant"
        >
          <ChatBubbleLeftRightIcon className="h-6 w-6" />
          <span className="ml-2 text-sm font-medium hidden sm:inline">
            MNFSR Assistant
          </span>
        </button>
      )}

      {/* Chatbot Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-96 h-[600px] bg-white rounded-lg shadow-2xl flex flex-col border border-gray-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary-700 to-primary-800 text-white p-4 rounded-t-lg flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <SparklesIcon className="h-5 w-5" />
              <h3 className="font-semibold text-lg">MNFSR Assistant</h3>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-primary-900 rounded-full p-1 transition-colors"
              aria-label="Close chatbot"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[80%] rounded-lg px-4 py-2 ${
                    message.role === "user"
                      ? "bg-primary-600 text-white"
                      : message.isError
                      ? "bg-red-100 text-red-800 border border-red-300"
                      : "bg-white text-gray-800 border border-gray-200"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  {message.context && message.role === "assistant" && (
                    <div className="mt-2 pt-2 border-t border-gray-200 text-xs text-gray-500">
                      <p className="font-semibold">Data Retrieved:</p>
                      {message.context.totalEmployees !== undefined && (
                        <p>Total Employees: {message.context.totalEmployees}</p>
                      )}
                      {message.context.totalUsers !== undefined && (
                        <p>Total Users: {message.context.totalUsers}</p>
                      )}
                      {message.context.totalJobInventory !== undefined && (
                        <div>
                          <p>Total Job Inventory Items: {message.context.totalJobInventory}</p>
                          {message.context.activeJobInventory !== undefined && (
                            <p>Active Items: {message.context.activeJobInventory}</p>
                          )}
                          {message.context.items && message.context.items.length > 0 && (
                            <p>Items: {message.context.items.length}</p>
                          )}
                        </div>
                      )}
                      {message.context.totalJobs !== undefined && (
                        <p>Total Jobs: {message.context.totalJobs} (Active: {message.context.activeJobs || 0})</p>
                      )}
                      {message.context.totalApplications !== undefined && (
                        <p>Total Applications: {message.context.totalApplications} (Pending: {message.context.pendingApplications || 0})</p>
                      )}
                      {message.context.totalInterviews !== undefined && (
                        <p>Total Interviews: {message.context.totalInterviews}</p>
                      )}
                      {message.context.totalCourses !== undefined && (
                        <p>Total Training Courses: {message.context.totalCourses}</p>
                      )}
                      {message.context.totalProjects !== undefined && (
                        <p>Total Projects: {message.context.totalProjects}</p>
                      )}
                      {message.context.totalDepartments !== undefined && (
                        <p>Total Departments: {message.context.totalDepartments}</p>
                      )}
                      {message.context.totalAgencies !== undefined && (
                        <p>Total Agencies: {message.context.totalAgencies}</p>
                      )}
                      {message.context.totalDisciplinaryCases !== undefined && (
                        <div>
                          <p>Total Disciplinary Cases: {message.context.totalDisciplinaryCases}</p>
                          {message.context.openCases !== undefined && (
                            <p>Open: {message.context.openCases}, Closed: {message.context.closedCases || 0}</p>
                          )}
                        </div>
                      )}
                      {message.context.employees && (
                        <p>Employees Found: {message.context.employees.length}</p>
                      )}
                      {message.context.activeLeaves && (
                        <p>Active Leaves: {message.context.activeLeaves.length}</p>
                      )}
                      {message.context.users && (
                        <p>Users Found: {message.context.users.length}</p>
                      )}
                    </div>
                  )}
                  <p className="text-xs mt-1 opacity-70">
                    {new Date(message.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 rounded-lg px-4 py-2">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions */}
          {suggestions.length > 0 && messages.length <= 1 && (
            <div className="px-4 py-2 bg-gray-100 border-t border-gray-200">
              <p className="text-xs text-gray-600 mb-2 font-medium">Suggestions:</p>
              <div className="flex flex-wrap gap-2">
                {suggestions.slice(0, 4).map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="text-xs bg-white hover:bg-primary-50 text-gray-700 px-3 py-1.5 rounded-full border border-gray-300 transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="border-t border-gray-200 p-4 bg-white rounded-b-lg">
            {isListening && (
              <div className="mb-2 flex items-center justify-center space-x-2 text-red-600 text-xs">
                <div className="relative">
                  <div className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-75"></div>
                  <MicrophoneIcon className="h-4 w-4 relative" />
                </div>
                <span className="font-medium">Listening...</span>
              </div>
            )}
            <div className="flex items-center space-x-2">
              <Input
                ref={inputRef}
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything about personnel management..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                disabled={isLoading || isListening}
              />
              {/* {isSpeechSupported && (
                <button
                  onClick={toggleListening}
                  disabled={isLoading}
                  className={`rounded-lg p-2 transition-colors ${
                    isListening
                      ? 'bg-red-600 hover:bg-red-700 text-white animate-pulse'
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                  } disabled:bg-gray-100 disabled:cursor-not-allowed`}
                  aria-label={isListening ? 'Stop listening' : 'Start voice input'}
                  title={isListening ? 'Stop listening' : 'Click to speak'}
                >
                  <MicrophoneIcon className="h-5 w-5" />
                </button>
              )} */}
              <button
                onClick={() => sendMessage()}
                disabled={isLoading || !inputMessage.trim() || isListening}
                className="bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg p-2 transition-colors"
                aria-label="Send message"
              >
                <PaperAirplaneIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="flex justify-between items-center mt-2">
              <button
                onClick={clearChat}
                className="text-xs text-gray-500 hover:text-gray-700"
                disabled={isListening}
              >
                Clear Chat
              </button>
              <p className="text-xs text-gray-400">
                {isSpeechSupported 
                  ? isListening 
                    ? 'Speaking...' 
                    : 'Press Enter to send or click mic to speak'
                  : 'Press Enter to send'
                }
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PersonnelChatbot;

