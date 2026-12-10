import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "react-hot-toast";
import {
  ClipboardDocumentListIcon,
  ChartBarIcon,
  PlusIcon,
  EyeIcon,
  PencilIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  CalendarIcon,
  UserIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";
import { LoadingSpinner, ConfirmDialog } from "../../components/shared";
import { performanceAPI } from "../../api/performance";
import { projectAPI } from "../../api/project";
import { kpiAPI } from "../../api/kpi";
import { fetchEmployeeProfile } from "../../store/slices/employeeSlice";
import { Input } from "../../components/shared";
const Tasks = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { profile } = useSelector((state) => state.employee);
  
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("projects"); // "projects" or "performance"
  
  // Projects state
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showProjectModal, setShowProjectModal] = useState(false);
  
  // Performance state
  const [performances, setPerformances] = useState([]);
  const [performanceGoals, setPerformanceGoals] = useState([]);
  const [selectedPerformance, setSelectedPerformance] = useState(null);
  const [showPerformanceModal, setShowPerformanceModal] = useState(false);
  const [showSelfAssessmentModal, setShowSelfAssessmentModal] = useState(false);
  
  // KPIs state
  const [kpis, setKpis] = useState([]);
  
  // Self-assessment form
  const [selfAssessmentForm, setSelfAssessmentForm] = useState({
    employeeComments: "",
    goals: []
  });

  useEffect(() => {
    // Check if user is authenticated
    if (!user) {
      console.log('No user found, redirecting to login...');
      return;
    }

    // Check if token exists
    const token = localStorage.getItem('token');
    if (!token) {
      console.log('No token found, redirecting to login...'); 
      return;
    }

    // Fetch employee profile if not already loaded
    if (!profile) {
      dispatch(fetchEmployeeProfile());
    }
    
    if (activeTab === "projects") {
      fetchProjects();
    } else {
      fetchPerformances();
      fetchPerformanceGoals();
      fetchKPIs();
    }
  }, [user, profile, dispatch, activeTab]);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      console.log('Fetching projects...');
      console.log('Current user:', user);
      console.log('Current profile:', profile);
      console.log('Token from localStorage:', localStorage.getItem('token'));
      
      const response = await projectAPI.getMyProjects();
      console.log('Projects response:', response);
      const data = response?.data?.data?.projects || 
                  response?.data?.projects || 
                  response?.data || 
                  [];
      console.log('Extracted projects data:', data);
      setProjects(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching projects:', error);
      console.error('Error details:', error.response?.data || error.message);
      toast.error(`Failed to fetch projects: ${error.response?.data?.message || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchPerformances = async () => {
    setLoading(true);
    try {
      console.log('Fetching performances...');
      const response = await performanceAPI.getMyPerformances();
      console.log('Performances response:', response);
      const data = response?.data?.data?.performances || 
                  response?.data?.performances || 
                  response?.data || 
                  [];
      console.log('Extracted performances data:', data);
      setPerformances(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching performances:', error);
      console.error('Error details:', error.response?.data || error.message);
      toast.error(`Failed to fetch performance reviews: ${error.response?.data?.message || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchPerformanceGoals = async () => {
    try {
      console.log('Fetching performance goals...');
      const response = await performanceAPI.getMyPerformanceGoals();
      console.log('Performance goals response:', response);
      const data = response?.data?.data?.goals || 
                  response?.data?.goals || 
                  response?.data || 
                  [];
      console.log('Extracted performance goals data:', data);
      setPerformanceGoals(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching performance goals:', error);
      console.error('Error details:', error.response?.data || error.message);
      toast.error(`Failed to fetch performance goals: ${error.response?.data?.message || error.message}`);
    }
  };

  const fetchKPIs = async () => {
    try {
      console.log('Fetching KPIs...');
      const response = await kpiAPI.getMyKPIs();
      console.log('KPIs response:', response);
      const data = response?.data?.data?.projects || 
                  response?.data?.projects || 
                  response?.data || 
                  [];
      console.log('Extracted KPIs data:', data);
      setKpis(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching KPIs:', error);
      console.error('Error details:', error.response?.data || error.message);
      toast.error(`Failed to fetch KPIs: ${error.response?.data?.message || error.message}`);
    }
  };

  const handleSubmitSelfAssessment = async () => {
    if (!selectedPerformance) return;

    setLoading(true);
    try {
      await performanceAPI.submitSelfAssessment(selectedPerformance.id, selfAssessmentForm);
      toast.success('Self-assessment submitted successfully');
      setShowSelfAssessmentModal(false);
      setSelectedPerformance(null);
      setSelfAssessmentForm({ employeeComments: "", goals: [] });
      fetchPerformances();
    } catch (error) {
      console.error('Error submitting self-assessment:', error);
      toast.error('Failed to submit self-assessment');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: "bg-yellow-100 text-yellow-800", icon: ExclamationTriangleIcon },
      in_progress: { color: "bg-blue-100 text-blue-800", icon: ClockIcon },
      completed: { color: "bg-green-100 text-green-800", icon: CheckCircleIcon },
      cancelled: { color: "bg-gray-100 text-gray-800", icon: XCircleIcon },
      not_started: { color: "bg-gray-100 text-gray-800", icon: ClockIcon },
      approved: { color: "bg-green-100 text-green-800", icon: CheckCircleIcon },
      rejected: { color: "bg-red-100 text-red-800", icon: XCircleIcon },
      draft: { color: "bg-yellow-100 text-yellow-800", icon: PencilIcon },
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        <Icon className="h-3 w-3 mr-1" />
        {status?.replace('_', ' ').toUpperCase()}
      </span>
    );
  };

  const getPriorityBadge = (priority) => {
    const priorityConfig = {
      low: { color: "bg-green-100 text-green-800" },
      medium: { color: "bg-yellow-100 text-yellow-800" },
      high: { color: "bg-red-100 text-red-800" },
      urgent: { color: "bg-red-100 text-red-800" },
    };

    const config = priorityConfig[priority] || priorityConfig.medium;

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        {priority?.toUpperCase()}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString();
  };

  const formatRating = (rating) => {
    if (!rating) return "-";
    return `${rating}/5`;
  };

  const renderProjectsTab = () => (
    <div className="space-y-6">
      {/* Projects Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium text-gray-900">My Projects & Tasks</h3>
          <p className="text-sm text-gray-500">Assigned projects and tasks</p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
            <FunnelIcon className="h-4 w-4 mr-2" />
            Filter
          </button>
          <button className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
            <MagnifyingGlassIcon className="h-4 w-4 mr-2" />
            Search
          </button>
        </div>
      </div>

      {/* Projects Content */}
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <LoadingSpinner />
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-12">
          <ClipboardDocumentListIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No projects assigned</h3>
          <p className="mt-1 text-sm text-gray-500">
            You don't have any assigned projects or tasks yet.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <div key={project.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h4 className="text-lg font-medium text-gray-900 mb-1">{project.title}</h4>
                  <p className="text-sm text-gray-500">{project.projectType?.replace('_', ' ').toUpperCase()}</p>
                </div>
                <div className="flex flex-col items-end space-y-2">
                  {getStatusBadge(project.status)}
                  {getPriorityBadge(project.priority)}
                </div>
              </div>
              
              <p className="text-sm text-gray-600 mb-4 line-clamp-3">{project.description}</p>
              
              <div className="space-y-2 mb-4">
                <div className="flex items-center text-sm text-gray-500">
                  <CalendarIcon className="h-4 w-4 mr-2" />
                  <span>Start: {formatDate(project.startDate)}</span>
                </div>
                <div className="flex items-center text-sm text-gray-500">
                  <CalendarIcon className="h-4 w-4 mr-2" />
                  <span>End: {formatDate(project.endDate)}</span>
                </div>
                {project.assignedByUser && (
                  <div className="flex items-center text-sm text-gray-500">
                    <UserIcon className="h-4 w-4 mr-2" />
                    <span>Assigned by: {project.assignedByUser.firstName} {project.assignedByUser.lastName}</span>
                  </div>
                )}
              </div>
              
              <div className="flex items-center justify-between">
                <button
                  onClick={() => {
                    setSelectedProject(project);
                    setShowProjectModal(true);
                  }}
                  className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                >
                  View Details
                </button>
                <div className="flex items-center space-x-2">
                  <button className="text-gray-400 hover:text-gray-600">
                    <EyeIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderPerformanceTab = () => (
    <div className="space-y-6">
      {/* Performance Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium text-gray-900">Performance & KPIs</h3>
          <p className="text-sm text-gray-500">Performance reviews and goals</p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
            <FunnelIcon className="h-4 w-4 mr-2" />
            Filter
          </button>
        </div>
      </div>

      {/* KPIs Section */}
      {kpis.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="text-lg font-medium text-gray-900 mb-4">Assigned KPIs</h4>
          <div className="grid gap-4 md:grid-cols-2">
            {kpis.map((kpi) => (
              <div key={kpi.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <h5 className="font-medium text-gray-900">{kpi.title}</h5>
                  {getStatusBadge(kpi.status)}
                </div>
                <p className="text-sm text-gray-600 mb-3">{kpi.description?.substring(0, 100)}...</p>
                <div className="space-y-2">
                  <div className="flex items-center text-sm text-gray-500">
                    <CalendarIcon className="h-4 w-4 mr-2" />
                    <span>Start: {formatDate(kpi.startDate)}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <CalendarIcon className="h-4 w-4 mr-2" />
                    <span>End: {formatDate(kpi.endDate)}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <UserIcon className="h-4 w-4 mr-2" />
                    <span>Priority: {kpi.priority?.toUpperCase()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Performance Goals Section */}
      {performanceGoals.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="text-lg font-medium text-gray-900 mb-4">Current Performance Goals</h4>
          <div className="grid gap-4 md:grid-cols-2">
            {performanceGoals.map((goal) => (
              <div key={goal.id} className="border border-gray-200 rounded-lg p-4">
                <h5 className="font-medium text-gray-900 mb-2">{goal.title}</h5>
                <p className="text-sm text-gray-600 mb-3">{goal.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Target: {goal.target}</span>
                  <span className="text-sm text-gray-500">Achieved: {goal.achieved}</span>
                </div>
                <div className="mt-2">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${Math.min((goal.achieved / goal.target) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Performance Reviews Section */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h4 className="text-lg font-medium text-gray-900">Performance Reviews</h4>
        </div>
        
        <div className="p-6">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <LoadingSpinner />
            </div>
          ) : performances.length === 0 ? (
            <div className="text-center py-12">
              <ChartBarIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No performance reviews</h3>
              <p className="mt-1 text-sm text-gray-500">
                You don't have any performance reviews yet.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {performances.map((performance) => (
                <div key={performance.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h5 className="text-lg font-medium text-gray-900">
                        {performance.reviewPeriod} Review
                      </h5>
                      <p className="text-sm text-gray-500">
                        {performance.reviewType?.replace('_', ' ').toUpperCase()}
                      </p>
                    </div>
                    <div className="flex flex-col items-end space-y-2">
                      {getStatusBadge(performance.status)}
                      {performance.overallRating && (
                        <span className="text-sm font-medium text-gray-900">
                          Rating: {formatRating(performance.overallRating)}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    {performance.jobKnowledge && (
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">{performance.jobKnowledge}</div>
                        <div className="text-xs text-gray-500">Job Knowledge</div>
                      </div>
                    )}
                    {performance.qualityOfWork && (
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{performance.qualityOfWork}</div>
                        <div className="text-xs text-gray-500">Quality of Work</div>
                      </div>
                    )}
                    {performance.teamwork && (
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">{performance.teamwork}</div>
                        <div className="text-xs text-gray-500">Teamwork</div>
                      </div>
                    )}
                    {performance.communication && (
                      <div className="text-center">
                        <div className="text-2xl font-bold text-orange-600">{performance.communication}</div>
                        <div className="text-xs text-gray-500">Communication</div>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-500">
                      Review Date: {formatDate(performance.reviewDate)}
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          setSelectedPerformance(performance);
                          setShowPerformanceModal(true);
                        }}
                        className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                      >
                        View Details
                      </button>
                      {performance.status === 'pending' && (
                        <button
                          onClick={() => {
                            setSelectedPerformance(performance);
                            setShowSelfAssessmentModal(true);
                          }}
                          className="text-green-600 hover:text-green-900 text-sm font-medium"
                        >
                          Submit Self-Assessment
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">Tasks & KPIs</h2>
            <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setActiveTab("projects")}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  activeTab === "projects"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Projects & Tasks
              </button>
              <button
                onClick={() => setActiveTab("performance")}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  activeTab === "performance"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Performance & KPIs
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {activeTab === "projects" ? renderProjectsTab() : renderPerformanceTab()}
        </div>
      </div>

      {/* Project Details Modal */}
      {showProjectModal && selectedProject && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Project Details</h3>
                <button
                  onClick={() => {
                    setShowProjectModal(false);
                    setSelectedProject(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircleIcon className="h-6 w-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900">{selectedProject.title}</h4>
                  <p className="text-sm text-gray-500">{selectedProject.projectType?.replace('_', ' ').toUpperCase()}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-600">{selectedProject.description}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm font-medium text-gray-500">Status:</span>
                    <div className="mt-1">{getStatusBadge(selectedProject.status)}</div>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-500">Priority:</span>
                    <div className="mt-1">{getPriorityBadge(selectedProject.priority)}</div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm font-medium text-gray-500">Start Date:</span>
                    <p className="text-sm text-gray-900">{formatDate(selectedProject.startDate)}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-500">End Date:</span>
                    <p className="text-sm text-gray-900">{formatDate(selectedProject.endDate)}</p>
                  </div>
                </div>
                
                {selectedProject.assignedByUser && (
                  <div>
                    <span className="text-sm font-medium text-gray-500">Assigned By:</span>
                    <p className="text-sm text-gray-900">
                      {selectedProject.assignedByUser.firstName} {selectedProject.assignedByUser.lastName}
                    </p>
                  </div>
                )}
              </div>
              
              <div className="flex justify-end pt-4">
                <button
                  onClick={() => {
                    setShowProjectModal(false);
                    setSelectedProject(null);
                  }}
                  className="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Self-Assessment Modal */}
      {showSelfAssessmentModal && selectedPerformance && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Submit Self-Assessment</h3>
                <button
                  onClick={() => {
                    setShowSelfAssessmentModal(false);
                    setSelectedPerformance(null);
                    setSelfAssessmentForm({ employeeComments: "", goals: [] });
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircleIcon className="h-6 w-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Employee Comments</label>
                  <TextArea
                    value={selfAssessmentForm.employeeComments}
                    onChange={(e) => setSelfAssessmentForm({ ...selfAssessmentForm, employeeComments: e.target.value })}
                    rows={4}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    placeholder="Share your thoughts on your performance..."
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  onClick={() => {
                    setShowSelfAssessmentModal(false);
                    setSelectedPerformance(null);
                    setSelfAssessmentForm({ employeeComments: "", goals: [] });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitSelfAssessment}
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? 'Submitting...' : 'Submit Assessment'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;
