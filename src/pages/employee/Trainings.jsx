import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { 
  CalendarIcon, 
  ClockIcon, 
  MapPinIcon, 
  UserGroupIcon,
  BookOpenIcon,
  CheckCircleIcon,
  XCircleIcon,
  EyeIcon,
  XMarkIcon,
  UserIcon,
  AcademicCapIcon,
  DocumentTextIcon
} from "@heroicons/react/24/outline";
import { trainingAPI } from "../../api/training";
import { Input } from "../../components/shared";
const EmployeeTrainings = () => {
  const { user } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState("available");
  const [sessions, setSessions] = useState([]);
  const [myTrainings, setMyTrainings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [enrolling, setEnrolling] = useState({});
  const [selectedSession, setSelectedSession] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [sessionsRes, trainingsRes] = await Promise.all([
        trainingAPI.getMyAvailableSessions({ status: "scheduled" }),
        trainingAPI.getMyTrainings()
      ]);

      console.log(trainingsRes.data.enrollments);
      
      setSessions(sessionsRes.data?.sessions || sessionsRes.data || []);
      setMyTrainings(trainingsRes.data?.enrollments || trainingsRes.data || []);
    } catch (error) {
      console.error("Error fetching training data:", error);
      toast.error("Failed to load training data");
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (sessionId) => {
    setEnrolling(prev => ({ ...prev, [sessionId]: true }));
    
    try {
      await trainingAPI.enrollInSession(sessionId);
      
      toast.success("Successfully enrolled in training session");
      fetchData(); // Refresh data
    } catch (error) {
      console.error("Error enrolling in training:", error);
      toast.error(error.response?.data?.message || "Failed to enroll in training");
    } finally {
      setEnrolling(prev => ({ ...prev, [sessionId]: false }));
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      approved: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
      enrolled: "bg-blue-100 text-blue-800",
      attending: "bg-purple-100 text-purple-800",
      completed: "bg-gray-100 text-gray-800",
      cancelled: "bg-red-100 text-red-800",
      withdrawn: "bg-gray-100 text-gray-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const isEnrolled = (sessionId) => {
    return myTrainings.some(training => training.sessionId === sessionId);
  };

  const getMyTrainingStatus = (sessionId) => {
    const training = myTrainings.find(t => t.sessionId === sessionId);
    return training?.status || null;
  };

  const handleWithdraw = async (enrollmentId) => {
    try {
      await trainingAPI.withdrawFromSession(enrollmentId);
      toast.success("Successfully withdrew from training session");
      fetchData(); // Refresh data
    } catch (error) {
      console.error("Error withdrawing from training:", error);
      toast.error(error.response?.data?.message || "Failed to withdraw from training");
    }
  };

  const handleViewDetails = (session) => {
    setSelectedSession(session);
    setShowDetailModal(true);
  };

  const closeDetailModal = () => {
    setShowDetailModal(false);
    setSelectedSession(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Training & Development</h1>
            <p className="text-gray-600 mt-1">
              Explore available training sessions and manage your enrollments
            </p>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <BookOpenIcon className="h-5 w-5" />
            <span>{sessions.length} Available Sessions</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white shadow rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab("available")}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === "available"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Available Trainings
            </button>
            <button
              onClick={() => setActiveTab("my-trainings")}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === "my-trainings"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              My Trainings ({myTrainings.length})
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === "available" && (
            <div className="space-y-4">
              {sessions.length === 0 ? (
                <div className="text-center py-12">
                  <BookOpenIcon className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No training sessions available</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Check back later for new training opportunities.
                  </p>
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {sessions.map((session) => {
                    const enrolled = isEnrolled(session.id);
                    const myStatus = getMyTrainingStatus(session.id);
                    
  return (
                      <div key={session.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 mb-1">
                              {session.title}
                            </h3>
                            <p className="text-sm text-gray-600 mb-2">
                              {session.course?.title}
                            </p>
                            {session.description && (
                              <p className="text-sm text-gray-500 line-clamp-2">
                                {session.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="space-y-3 mb-4">
                          <div className="flex items-center text-sm text-gray-600">
                            <CalendarIcon className="h-4 w-4 mr-2" />
                            <span>{formatDate(session.startDate)} - {formatDate(session.endDate)}</span>
                          </div>
                          
                          <div className="flex items-center text-sm text-gray-600">
                            <ClockIcon className="h-4 w-4 mr-2" />
                            <span>{formatTime(session.startDate)} - {formatTime(session.endDate)}</span>
                          </div>

                          {session.venue && (
                            <div className="flex items-center text-sm text-gray-600">
                              <MapPinIcon className="h-4 w-4 mr-2" />
                              <span>{session.venue}</span>
                            </div>
                          )}

                          {session.maxParticipants && (
                            <div className="flex items-center text-sm text-gray-600">
                              <UserGroupIcon className="h-4 w-4 mr-2" />
                              <span>Max {session.maxParticipants} participants</span>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center justify-between">
                          {enrolled ? (
                            <div className="flex items-center space-x-2">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(myStatus)}`}>
                                {myStatus}
                              </span>
                              <button
                                onClick={() => handleViewDetails(session)}
                                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                              >
                                <EyeIcon className="h-4 w-4" />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => handleEnroll(session.id)}
                              disabled={enrolling[session.id]}
                              className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {enrolling[session.id] ? "Enrolling..." : "Enroll Now"}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === "my-trainings" && (
            <div className="space-y-4">
              {myTrainings.length === 0 ? (
                <div className="text-center py-12">
                  <BookOpenIcon className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No enrollments yet</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Enroll in available training sessions to see them here.
                  </p>
                </div>
              ) : (
                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                  <table className="min-w-full divide-y divide-gray-300">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Training
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Session
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {myTrainings.map((training) => (
                        <tr key={training.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {training.session?.course?.title}
                              </div>
                              <div className="text-sm text-gray-500">
                                {training.session?.course?.category} • {training.session?.course?.level}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {training.session?.title}
                            </div>
                            <div className="text-sm text-gray-500">
                              {training.session?.sessionCode}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatDate(training.session?.startDate)} - {formatDate(training.session?.endDate)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(training.status)}`}>
                              {training.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button
                              onClick={() => handleViewDetails(training.session)}
                              className="text-blue-600 hover:text-blue-900 mr-4"
                            >
                              View Details
                            </button>
                            {training.status === "pending" && (
                              <button
                                onClick={() => handleWithdraw(training.id)}
                                className="text-red-600 hover:text-red-900"
                              >
                                Withdraw
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Training Session Detail Modal */}
      {showDetailModal && selectedSession && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              {/* Modal Header */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Training Session Details
                </h3>
                <button
                  onClick={closeDetailModal}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="space-y-6">
                {/* Session Title and Course */}
                <div>
                  <h4 className="text-xl font-semibold text-gray-900 mb-2">
                    {selectedSession.title}
                  </h4>
                  <p className="text-lg text-gray-600 mb-1">
                    {selectedSession.course?.title}
                  </p>
                  <p className="text-sm text-gray-500">
                    {selectedSession.course?.category} • {selectedSession.course?.level}
                  </p>
                </div>

                {/* Session Description */}
                {selectedSession.description && (
                  <div>
                    <h5 className="text-sm font-medium text-gray-900 mb-2">Description</h5>
                    <p className="text-sm text-gray-600">{selectedSession.description}</p>
                  </div>
                )}

                {/* Session Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Date and Time */}
                  <div className="space-y-3">
                    <div className="flex items-center text-sm text-gray-600">
                      <CalendarIcon className="h-4 w-4 mr-2" />
                      <span>{formatDate(selectedSession.startDate)} - {formatDate(selectedSession.endDate)}</span>
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-600">
                      <ClockIcon className="h-4 w-4 mr-2" />
                      <span>{formatTime(selectedSession.startDate)} - {formatTime(selectedSession.endDate)}</span>
                    </div>

                    {selectedSession.venue && (
                      <div className="flex items-center text-sm text-gray-600">
                        <MapPinIcon className="h-4 w-4 mr-2" />
                        <span>{selectedSession.venue}</span>
                      </div>
                    )}
                  </div>

                  {/* Capacity and Status */}
                  <div className="space-y-3">
                    {selectedSession.maxParticipants && (
                      <div className="flex items-center text-sm text-gray-600">
                        <UserGroupIcon className="h-4 w-4 mr-2" />
                        <span>Max {selectedSession.maxParticipants} participants</span>
                      </div>
                    )}

                    {selectedSession.currentParticipants && (
                      <div className="flex items-center text-sm text-gray-600">
                        <UserIcon className="h-4 w-4 mr-2" />
                        <span>{selectedSession.currentParticipants} enrolled</span>
                      </div>
                    )}

                    <div className="flex items-center text-sm text-gray-600">
                      <AcademicCapIcon className="h-4 w-4 mr-2" />
                      <span>Session Code: {selectedSession.sessionCode}</span>
                    </div>
                  </div>
                </div>

                {/* Course Information */}
                {selectedSession.course && (
                  <div className="border-t pt-4">
                    <h5 className="text-sm font-medium text-gray-900 mb-2">Course Information</h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Duration:</span> {selectedSession.course.duration || 'N/A'}
                      </div>
                      <div>
                        <span className="font-medium">Credits:</span> {selectedSession.course.credits || 'N/A'}
                      </div>
                      <div>
                        <span className="font-medium">Prerequisites:</span> {selectedSession.course.prerequisites || 'None'}
                      </div>
                      <div>
                        <span className="font-medium">Instructor:</span> {selectedSession.course.instructor || 'TBD'}
                      </div>
                    </div>
                  </div>
                )}

                {/* Learning Objectives */}
                {selectedSession.learningObjectives && (
                  <div className="border-t pt-4">
                    <h5 className="text-sm font-medium text-gray-900 mb-2">Learning Objectives</h5>
                    <ul className="text-sm text-gray-600 list-disc list-inside space-y-1">
                      {selectedSession.learningObjectives.split('\n').map((objective, index) => (
                        <li key={index}>{objective.trim()}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Materials Required */}
                {selectedSession.materialsRequired && (
                  <div className="border-t pt-4">
                    <h5 className="text-sm font-medium text-gray-900 mb-2">Materials Required</h5>
                    <p className="text-sm text-gray-600">{selectedSession.materialsRequired}</p>
                  </div>
                )}

                {/* Notes */}
                {selectedSession.notes && (
                  <div className="border-t pt-4">
                    <h5 className="text-sm font-medium text-gray-900 mb-2">Additional Notes</h5>
                    <p className="text-sm text-gray-600">{selectedSession.notes}</p>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end space-x-3 mt-6 pt-4 border-t">
                <button
                  onClick={closeDetailModal}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Close
                </button>
                {!isEnrolled(selectedSession.id) && (
                  <button
                    onClick={() => {
                      closeDetailModal();
                      handleEnroll(selectedSession.id);
                    }}
                    disabled={enrolling[selectedSession.id]}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {enrolling[selectedSession.id] ? "Enrolling..." : "Enroll Now"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeTrainings;
