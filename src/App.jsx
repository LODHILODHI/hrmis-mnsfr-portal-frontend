import React, { useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { Provider, useDispatch, useSelector } from "react-redux";
import { store } from "./store";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import RouteWithPermission from "./components/RouteWithPermission";
import PermissionsProvider from "./components/PermissionsProvider";
import Layout from "./components/layout/Layout";
import Dashboard from "./pages/dashboard/index";
import Users from "./pages/users/Users";
import UserForm from "./pages/users/UserForm";
import UserDetails from "./pages/users/UserDetails";
import Settings from "./pages/settings/Settings";
import Roles from "./pages/roles/Roles";
import RoleForm from "./pages/roles/RoleForm";
import RoleDetails from "./pages/roles/RoleDetails";
import Login from "./pages/auth/Login";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import MFA from "./pages/auth/MFA";
import FirstTimePassword from "./pages/personnel/employees/components/FirstTimePassword";
import Unauthorized from "./pages/error/Unauthorized";
import NotFound from "./pages/error/NotFound";
import { Toaster } from "react-hot-toast";
import DashboardLayout from "./components/layout/DashboardLayout";
import Profile from "./pages/profile/Profile";
import { checkAuthStatus, authChecked } from "./store/slices/authSlice";

import Applications from "./pages/JobMgmt/applications";
import ApplicationDetail from "./pages/JobMgmt/applications/Detail";
import Jobs from "./pages/JobMgmt/jobs";
import JobCreate from "./pages/JobMgmt/jobs/Create";
import JobEdit from "./pages/JobMgmt/jobs/Edit";
import JobDetail from "./pages/JobMgmt/jobs/Detail";
import JobInventory from "./pages/JobMgmt/job-inventory";
import JobInventoryCreate from "./pages/JobMgmt/job-inventory/Create";
import JobInventoryEdit from "./pages/JobMgmt/job-inventory/Edit";
import JobInventoryDetail from "./pages/JobMgmt/job-inventory/Detail";
import Interviews from "./pages/JobMgmt/interviews";
import InterviewPanelCreate from "./pages/JobMgmt/interviews/panels/Create";
import InterviewPanelDetail from "./pages/JobMgmt/interviews/panels/Detail";
import InterviewPanelEdit from "./pages/JobMgmt/interviews/panels/Edit";
import InterviewResultCreate from "./pages/JobMgmt/interviews/results/Create";
import InterviewResultDetail from "./pages/JobMgmt/interviews/results/Detail";
import InterviewResultEdit from "./pages/JobMgmt/interviews/results/Edit";
import Memos from "./pages/JobMgmt/memos";
import MemoCreate from "./pages/JobMgmt/memos/Create";
import MemoEdit from "./pages/JobMgmt/memos/Edit";
import MemoDetail from "./pages/JobMgmt/memos/Detail";
import Shortlist from "./pages/JobMgmt/shortlists";
import ShortlistDetail from "./pages/JobMgmt/shortlists/Detail";
import Offers from "./pages/JobMgmt/offers";

// Personnel Management
import Employees from "./pages/personnel/employees";
import EmployeeDetail from "./pages/personnel/employees/Detail";
import EmployeeForm from "./pages/personnel/employees/Form";
import Attendance from "./pages/personnel/attendance";
import AttendanceDetail from "./pages/personnel/attendance/Detail";
import AttendanceForm from "./pages/personnel/attendance/Form";
import LeaveManagement from "./pages/personnel/leave";
import LeaveDetail from "./pages/personnel/leave/Detail";
import LeaveForm from "./pages/personnel/leave/Form";
import Payroll from "./pages/personnel/payroll";
import PayrollDetail from "./pages/personnel/payroll/Detail";
import PayrollForm from "./pages/personnel/payroll/Form";
import Performance from "./pages/personnel/performance";
import PerformanceDetail from "./pages/personnel/performance/Detail";
import PerformanceForm from "./pages/personnel/performance/Form";

// Training & Development
import TrainingIndex from "./pages/personnel/training";
import TrainingCoursesCreate from "./pages/personnel/training/courses/Create";
import TrainingCoursesDetail from "./pages/personnel/training/courses/Detail";
import TrainingCoursesEdit from "./pages/personnel/training/courses/Edit";
import TrainingSessionsCreate from "./pages/personnel/training/sessions/Create";
import TrainingSessionsDetail from "./pages/personnel/training/sessions/Detail";
import TrainingSessionsEdit from "./pages/personnel/training/sessions/Edit";
import EmployeeTrainingManagement from "./pages/personnel/training/employee-trainings";
import EnrollEmployee from "./pages/personnel/training/employee-trainings/Enroll";
import EmployeeTrainingDetail from "./pages/personnel/training/employee-trainings/Detail";
import EditEmployeeTraining from "./pages/personnel/training/employee-trainings/Edit";

// Disciplinary Management
import DisciplinaryIndex from "./pages/personnel/disciplinary";
import DisciplinaryCreate from "./pages/personnel/disciplinary/Create";
import DisciplinaryDetail from "./pages/personnel/disciplinary/Detail";
import DisciplinaryEdit from "./pages/personnel/disciplinary/Edit";
import WitnessesManagement from "./pages/personnel/disciplinary/witnesses";
import InvestigationsManagement from "./pages/personnel/disciplinary/investigations";

// Admin Management - Organizational Structure
import Ministries from "./pages/admin/ministries";
import MinistryForm from "./pages/admin/ministries/Form";
import MinistryDetail from "./pages/admin/ministries/Detail";
import Agencies from "./pages/admin/agencies";
import AgencyForm from "./pages/admin/agencies/Form";
import AgencyDetail from "./pages/admin/agencies/Detail";
import Departments from "./pages/admin/departments";
import DepartmentForm from "./pages/admin/departments/Form";
import DepartmentDetail from "./pages/admin/departments/Detail";

// Workflow Management
import WorkflowRoutes from "./pages/admin/workflow/index";

// Projects & KPI Management
import ProjectsIndex from "./pages/personnel/projects";
import ProjectsCreate from "./pages/personnel/projects/Create";
import ProjectsDetail from "./pages/personnel/projects/Detail";
import ProjectsEdit from "./pages/personnel/projects/Edit";

// Tasks Management
import TasksManagement from "./pages/personnel/tasks";
import TasksCreate from "./pages/personnel/tasks/Create";
import TasksDetail from "./pages/personnel/tasks/Detail";
import TasksEdit from "./pages/personnel/tasks/Edit";

// KPIs Management
import KPIManagement from "./pages/personnel/kpi/index";
import KPICreate from "./pages/personnel/kpi/Create";
import KPIDetail from "./pages/personnel/kpi/Detail";
import KPIEdit from "./pages/personnel/kpi/Edit";

// HR Core Management
import HRCoreDashboard from "./pages/hrCore";
import LeaveTypes from "./pages/hrCore/leaveTypes";
import LeaveTypeCreate from "./pages/hrCore/leaveTypes/Create";
import LeaveTypeEdit from "./pages/hrCore/leaveTypes/Edit";
import LeaveTypeDetail from "./pages/hrCore/leaveTypes/Detail";
import ContractTypes from "./pages/hrCore/contractTypes";
import ContractTypeCreate from "./pages/hrCore/contractTypes/Create";
import ContractTypeEdit from "./pages/hrCore/contractTypes/Edit";
import ContractTypeDetail from "./pages/hrCore/contractTypes/Detail";
import PayScales from "./pages/hrCore/payScales";
import PayScaleCreate from "./pages/hrCore/payScales/Create";
import PayScaleEdit from "./pages/hrCore/payScales/Edit";
import PayScaleDetail from "./pages/hrCore/payScales/Detail";
import PayScaleReport from "./pages/hrCore/payScales/report";
import Grades from "./pages/hrCore/grades";
import GradeCreate from "./pages/hrCore/grades/Create";
import GradeEdit from "./pages/hrCore/grades/Edit";
import GradeDetail from "./pages/hrCore/grades/Detail";
import Locations from "./pages/hrCore/locations";
import LocationCreate from "./pages/hrCore/locations/Create";
import LocationEdit from "./pages/hrCore/locations/Edit";
import LocationDetail from "./pages/hrCore/locations/Detail";
import Allowances from "./pages/hrCore/allowances";
import AllowanceCreate from "./pages/hrCore/allowances/Create";
import AllowanceEdit from "./pages/hrCore/allowances/Edit";
import AllowanceDetail from "./pages/hrCore/allowances/Detail";
import Deductions from "./pages/hrCore/deductions";
import DeductionCreate from "./pages/hrCore/deductions/Create";
import DeductionEdit from "./pages/hrCore/deductions/Edit";
import DeductionDetail from "./pages/hrCore/deductions/Detail";
import Countries from "./pages/hrCore/countries";
import CountryCreate from "./pages/hrCore/countries/Create";
import CountryEdit from "./pages/hrCore/countries/Edit";
import CountryDetail from "./pages/hrCore/countries/Detail";
import Religions from "./pages/hrCore/religions";
import ReligionCreate from "./pages/hrCore/religions/Create";
import ReligionEdit from "./pages/hrCore/religions/Edit";
import ReligionDetail from "./pages/hrCore/religions/Detail";
import Policies from "./pages/hrCore/policies";
import PolicyCreate from "./pages/hrCore/policies/Create";
import PolicyEdit from "./pages/hrCore/policies/Edit";
import PolicyDetail from "./pages/hrCore/policies/Detail";
import Shifts from "./pages/hrCore/shifts";
import ShiftCreate from "./pages/hrCore/shifts/Create";
import ShiftEdit from "./pages/hrCore/shifts/Edit";
import ShiftDetail from "./pages/hrCore/shifts/Detail";
import Rewards from "./pages/hrCore/rewards";
import RewardCreate from "./pages/hrCore/rewards/Create";
import RewardEdit from "./pages/hrCore/rewards/Edit";
import RewardDetail from "./pages/hrCore/rewards/Detail";

// Rosters
import Rosters from "./pages/hrCore/rosters";
import RosterCreate from "./pages/hrCore/rosters/Create";
import RosterEdit from "./pages/hrCore/rosters/Edit";
import RosterDetail from "./pages/hrCore/rosters/Detail";
import ConfigureShifts from "./pages/hrCore/rosters/ConfigureShifts";

// Attendance Records
import AttendanceRecords from "./pages/hrCore/attendance";
import AttendanceRecordCreate from "./pages/hrCore/attendance/Create";
import AttendanceRecordEdit from "./pages/hrCore/attendance/Edit";
import AttendanceRecordDetail from "./pages/hrCore/attendance/Detail";
import Announcements from "./pages/hrCore/announcements";
import AnnouncementCreate from "./pages/hrCore/announcements/Create";
import AnnouncementEdit from "./pages/hrCore/announcements/Edit";
import AnnouncementDetail from "./pages/hrCore/announcements/Detail";

// Document Management System
import DocumentManagementDashboard from "./pages/documentMgmt";
import Documents from "./pages/documentMgmt/documents";
import DocumentCreate from "./pages/documentMgmt/documents/Create";
import DocumentDetail from "./pages/documentMgmt/documents/Detail";
import Templates from "./pages/documentMgmt/templates";
import DocumentExtraction from "./pages/documentMgmt/extraction";
import DocumentStatistics from "./pages/documentMgmt/statistics";

// External pages (no authentication required)
import Landing from "./pages/external/Landing";
import JobListings from "./pages/external/JobListings";
import JobApplication from "./pages/external/JobApplication";
import ApplicationSuccess from "./pages/external/ApplicationSuccess";
import ApplicationTracking from "./pages/external/ApplicationTracking";
import EmployeeLayout from "./components/layout/EmployeeLayout";
import {
  EmployeeDashboard,
  EmployeeAttendance,
  EmployeeShifts,
  EmployeeLeaves,
  EmployeeTrainings,
  EmployeeTasks,
  EmployeeReporting,
  EmployeeGratuity,
  EmployeePromotions,
  EmployeeDiscipline,
  EmployeePayslips,
  EmployeeRoster,
  EmployeeResumption,
  EmployeeProfile,
  EmployeeChangePassword,
  EmployeeTravelRequest,
  EmployeeAdvanceSalaryRequest,
  EmployeeOvertimeRequest,
  EmployeeAwards,
  EmployeeProjects,
  
} from "./pages/employee";
import EmployeeShiftRoster from "./pages/employee/ShiftRoster";
import EmployeeJobListings from "./pages/employee/JobListings";
import InternalJobApplication from "./pages/employee/JobApplication";
import EmployeeApplicationSuccess from "./pages/employee/ApplicationSuccess";
import EmployeeApplications from "./pages/employee/Applications";
import EmployeeApplicationTracking from "./pages/employee/ApplicationTracking";
import EmployeeJobDetails from "./pages/employee/JobDetails";
// import EmployeeRoster from "./pages/employee/Roster";

import '../src/styles/rich-text-editor.css';
import Retirement from "./pages/personnel/retirement";
import RetirementCreate from "./pages/personnel/retirement/Create";
import RetirementDetail from "./pages/personnel/retirement/Detail";
import RetirementEdit from "./pages/personnel/retirement/Edit";
import Transfers from "./pages/personnel/transfers";
import TransferCreate from "./pages/personnel/transfers/Create";
import TransferDetail from "./pages/personnel/transfers/Detail";
import TransferEdit from "./pages/personnel/transfers/Edit";
import Promotions from "./pages/personnel/promotions";
import PromotionCreate from "./pages/personnel/promotions/Create";
import PromotionDetail from "./pages/personnel/promotions/Detail";
import PromotionEdit from "./pages/personnel/promotions/Edit";


const AppRoutes = () => {
  const dispatch = useDispatch();
  const { loading, authChecked, isAuthenticated, user } = useSelector(
    (state) => state.auth
  );
  const location = useLocation();

  // Debug logging
  console.log("AppRoutes Debug:", {
    pathname: location.pathname,
    isAuthenticated,
    roleType: user?.role?.type,
    authChecked,
    loading
  });

  useEffect(() => {
    if (!authChecked) {
      console.log("App: Starting auth check...");
      dispatch(checkAuthStatus());
    }
  }, [dispatch, authChecked]);

  // Debug logging
  console.log("App: Auth state:", {
    loading,
    authChecked,
    isAuthenticated,
    user: user ? { id: user.id, email: user.email, role: user.role?.type } : null
  });

  // Show loading state while checking authentication
  if (loading && !authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
              <Route
          path="/login"
          element={
            !isAuthenticated ? (
              <Login />
            ) : (
              <Navigate
                to={user?.role?.type === 'employee' ? '/employee' : (location.state?.from?.pathname || '/dashboard')}
                replace
              />
            )
          }
        />
      <Route
        path="/"
        element={
          !isAuthenticated ? (
            <Navigate to="/login" state={{ from: location }} replace />
          ) : (
            // Redirect based on role type
            <Navigate 
              to={user?.role?.type === 'employee' ? '/employee' : '/dashboard'} 
              replace 
            />
          )
        }
      />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/mfa" element={<MFA />} />
      <Route path="/set-first-time-password" element={<FirstTimePassword />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* External Routes (No Authentication Required) */}
      <Route path="/external" element={<Landing />} />
      <Route path="/external/jobs" element={<JobListings />} />
      <Route path="/external/jobs/:id/apply" element={<JobApplication />} />
      <Route
        path="/external/application-success"
        element={<ApplicationSuccess />}
      />
      <Route path="/external/track" element={<ApplicationTracking />} />

      {/* Protected Routes - Admin/System area */}
      <Route
        element={
          <ProtectedRoute requireAdmin={true}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/users" element={
          <RouteWithPermission module="admin_management" action="read">
            <Users />
          </RouteWithPermission>
        } />
        <Route path="/roles" element={
          <RouteWithPermission module="admin_management" action="read">
            <Roles />
          </RouteWithPermission>
        } />
        <Route path="/settings" element={<Settings />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/applications" element={
          <RouteWithPermission module="job_management" action="read">
            <Applications />
          </RouteWithPermission>
        } />
        <Route path="/jobs" element={
          <RouteWithPermission module="job_management" action="read">
            <Jobs />
          </RouteWithPermission>
        } />
        <Route path="/interviews" element={
          <RouteWithPermission module="job_management" action="read">
            <Interviews />
          </RouteWithPermission>
        } />
        <Route
          path="/interviews/panels/create"
          element={<InterviewPanelCreate />}
        />
        <Route
          path="/interviews/panels/:id"
          element={<InterviewPanelDetail />}
        />
        <Route
          path="/interviews/panels/:id/edit"
          element={<InterviewPanelEdit />}
        />
        <Route
          path="/interviews/results/create"
          element={<InterviewResultCreate />}
        />
        <Route
          path="/interviews/results/:id"
          element={<InterviewResultDetail />}
        />
        <Route
          path="/interviews/results/:id/edit"
          element={<InterviewResultEdit />}
        />
        <Route path="/memos" element={
          <RouteWithPermission module="job_management" action="read">
            <Memos />
          </RouteWithPermission>
        } />
        <Route path="/job-inventory" element={
          <RouteWithPermission module="job_management" action="read">
            <JobInventory />
          </RouteWithPermission>
        } />
        <Route path="/jobs/create" element={<JobCreate />} />
        <Route path="/jobs/:id/edit" element={<JobEdit />} />
        <Route path="/jobs/:id" element={<JobDetail />} />
        <Route path="/job-inventory/create" element={<JobInventoryCreate />} />
        <Route path="/job-inventory/:id/edit" element={<JobInventoryEdit />} />
        <Route path="/job-inventory/:id" element={<JobInventoryDetail />} />
        <Route path="/shortlists" element={<Shortlist />} />
        <Route path="/shortlists/:id" element={<ShortlistDetail />} />
        <Route path="/offers" element={<Offers />} />
        <Route path="/memos/create" element={<MemoCreate />} />
        <Route path="/memos/:id/edit" element={<MemoEdit />} />
        <Route path="/memos/:id" element={<MemoDetail />} />
        <Route path="/applications/:id" element={<ApplicationDetail />} />

        {/* Personnel Management Routes */}
        <Route path="/personnel/employees" element={
          <RouteWithPermission module="personnel_management" action="read">
            <Employees />
          </RouteWithPermission>
        } />
        <Route path="/personnel/employees/create" element={<EmployeeForm />} />
        <Route path="/personnel/employees/:id" element={<EmployeeDetail />} />


        <Route path="/personnel/attendance" element={<Attendance />} />
        <Route
          path="/personnel/attendance/create"
          element={<AttendanceForm />}
        />
        <Route
          path="/personnel/attendance/:id"
          element={<AttendanceDetail />}
        />
        <Route
          path="/personnel/attendance/:id/edit"
          element={<AttendanceForm />}
        />

        <Route path="/personnel/leave" element={<LeaveManagement />} />
        <Route path="/personnel/leave/create" element={<LeaveForm />} />
        <Route path="/personnel/leave/:id" element={<LeaveDetail />} />
        <Route path="/personnel/leave/:id/edit" element={<LeaveForm />} />

        <Route path="/personnel/payroll" element={<Payroll />} />
        <Route path="/personnel/payroll/create" element={<PayrollForm />} />
        <Route path="/personnel/payroll/:id" element={<PayrollDetail />} />
        <Route path="/personnel/payroll/:id/edit" element={<PayrollForm />} />

        <Route path="/personnel/performance" element={<Performance />} />
        <Route
          path="/personnel/performance/create"
          element={<PerformanceForm />}
        />
        <Route
          path="/personnel/performance/:id"
          element={<PerformanceDetail />}
        />
        <Route
          path="/personnel/performance/:id/edit"
          element={<PerformanceForm />}
        />

        <Route path="/personnel/retirement" element={<Retirement />} />
        <Route path="/personnel/retirement/create" element={<RetirementCreate />} />
        <Route path="/personnel/retirement/:id" element={<RetirementDetail />} />
        <Route path="/personnel/retirement/:id/edit" element={<RetirementEdit />} />
        
        <Route path="/personnel/transfers" element={<Transfers />} />
        <Route path="/personnel/transfers/create" element={<TransferCreate />} />
        <Route path="/personnel/transfers/:id" element={<TransferDetail />} />
        <Route path="/personnel/transfers/:id/edit" element={<TransferEdit />} />
        
        <Route path="/personnel/promotions" element={<Promotions />} />
        <Route path="/personnel/promotions/create" element={<PromotionCreate />} />
        <Route path="/personnel/promotions/:id" element={<PromotionDetail />} />
        <Route path="/personnel/promotions/:id/edit" element={<PromotionEdit />} />

        {/* Training & Development Routes */}
        <Route path="/personnel/training" element={<TrainingIndex />} />
        <Route
          path="/personnel/training/courses/create"
          element={<TrainingCoursesCreate />}
        />
        <Route
          path="/personnel/training/courses/:id"
          element={<TrainingCoursesDetail />}
        />
        <Route
          path="/personnel/training/courses/:id/edit"
          element={<TrainingCoursesEdit />}
        />
        <Route
          path="/personnel/training/sessions/create"
          element={<TrainingSessionsCreate />}
        />
        <Route
          path="/personnel/training/sessions/:id"
          element={<TrainingSessionsDetail />}
        />
        <Route
          path="/personnel/training/sessions/:id/edit"
          element={<TrainingSessionsEdit />}
        />
        
        {/* Employee Training Routes */}
        <Route
          path="/personnel/training/employee-trainings"
          element={<EmployeeTrainingManagement />}
        />
        <Route
          path="/personnel/training/employee-trainings/enroll"
          element={<EnrollEmployee />}
        />
        <Route
          path="/personnel/training/employee-trainings/:id"
          element={<EmployeeTrainingDetail />}
        />
        <Route
          path="/personnel/training/employee-trainings/:id/edit"
          element={<EditEmployeeTraining />}
        />

        {/* Disciplinary Management Routes */}
        <Route path="/personnel/disciplinary" element={<DisciplinaryIndex />} />
        <Route
          path="/personnel/disciplinary/create"
          element={<DisciplinaryCreate />}
        />
        <Route
          path="/personnel/disciplinary/:id"
          element={<DisciplinaryDetail />}
        />
        <Route
          path="/personnel/disciplinary/:id/edit"
          element={<DisciplinaryEdit />}
        />
        <Route
          path="/personnel/disciplinary/:caseId/witnesses"
          element={<WitnessesManagement />}
        />
        <Route
          path="/personnel/disciplinary/:caseId/investigations"
          element={<InvestigationsManagement />}
        />

        {/* Projects & KPI Management Routes */}
        <Route path="/personnel/projects" element={<ProjectsIndex />} />
        <Route path="/personnel/projects/create" element={<ProjectsCreate />} />
        <Route path="/personnel/projects/:id" element={<ProjectsDetail />} />
        <Route path="/personnel/projects/:id/edit" element={<ProjectsEdit />} />

        {/* Admin Management - Organizational Structure Routes */}
        <Route path="/admin/ministries" element={<Ministries />} />
        <Route path="/admin/ministries/create" element={<MinistryForm />} />
        <Route path="/admin/ministries/:id" element={<MinistryDetail />} />
        <Route path="/admin/ministries/:id/edit" element={<MinistryForm />} />

        <Route path="/admin/agencies" element={<Agencies />} />
        <Route path="/admin/agencies/create" element={<AgencyForm />} />
        <Route path="/admin/agencies/:id" element={<AgencyDetail />} />
        <Route path="/admin/agencies/:id/edit" element={<AgencyForm />} />

        <Route path="/admin/departments" element={<Departments />} />
        <Route path="/admin/departments/create" element={<DepartmentForm />} />
        <Route path="/admin/departments/:id" element={<DepartmentDetail />} />
        <Route
          path="/admin/departments/:id/edit"
          element={<DepartmentForm />}
        />

        {/* Workflow Management Routes */}
        <Route path="/admin/workflow/*" element={<WorkflowRoutes />} />

        {/* HR Core Routes */}
        <Route path="/hr-core" element={
          <RouteWithPermission module="hr_core" action="read">
            <HRCoreDashboard />
          </RouteWithPermission>
        } />

        {/* Leave Types */}
        <Route path="/hr-core/leave-types" element={<LeaveTypes />} />
        <Route
          path="/hr-core/leave-types/create"
          element={<LeaveTypeCreate />}
        />
        <Route path="/hr-core/leave-types/:id" element={<LeaveTypeDetail />} />
        <Route
          path="/hr-core/leave-types/:id/edit"
          element={<LeaveTypeEdit />}
        />

        {/* Contract Types */}
        <Route path="/hr-core/contract-types" element={<ContractTypes />} />
        <Route
          path="/hr-core/contract-types/create"
          element={<ContractTypeCreate />}
        />
        <Route
          path="/hr-core/contract-types/:id"
          element={<ContractTypeDetail />}
        />
        <Route
          path="/hr-core/contract-types/:id/edit"
          element={<ContractTypeEdit />}
        />

        {/* Pay Scales */}
        <Route path="/hr-core/pay-scales" element={<PayScales />} />
        <Route path="/hr-core/pay-scales/create" element={<PayScaleCreate />} />
        <Route path="/hr-core/pay-scales/:id" element={<PayScaleDetail />} />
        <Route path="/hr-core/pay-scales/:id/edit" element={<PayScaleEdit />} />
        <Route path="/hr-core/pay-scales/report" element={<PayScaleReport />} />

        {/* Grades */}
        <Route path="/hr-core/grades" element={<Grades />} />
        <Route path="/hr-core/grades/create" element={<GradeCreate />} />
        <Route path="/hr-core/grades/:id" element={<GradeDetail />} />
        <Route path="/hr-core/grades/:id/edit" element={<GradeEdit />} />

        {/* Locations */}
        <Route path="/hr-core/locations" element={<Locations />} />
        <Route path="/hr-core/locations/create" element={<LocationCreate />} />
        <Route path="/hr-core/locations/:id" element={<LocationDetail />} />
        <Route path="/hr-core/locations/:id/edit" element={<LocationEdit />} />

        {/* Allowances */}
        <Route path="/hr-core/allowances" element={<Allowances />} />
        <Route
          path="/hr-core/allowances/create"
          element={<AllowanceCreate />}
        />
        <Route path="/hr-core/allowances/:id" element={<AllowanceDetail />} />
        <Route
          path="/hr-core/allowances/:id/edit"
          element={<AllowanceEdit />}
        />

        {/* Deductions */}
        <Route path="/hr-core/deductions" element={<Deductions />} />
        <Route
          path="/hr-core/deductions/create"
          element={<DeductionCreate />}
        />
        <Route path="/hr-core/deductions/:id" element={<DeductionDetail />} />
        <Route
          path="/hr-core/deductions/:id/edit"
          element={<DeductionEdit />}
        />

        {/* Countries */}
        <Route path="/hr-core/countries" element={<Countries />} />
        <Route path="/hr-core/countries/create" element={<CountryCreate />} />
        <Route path="/hr-core/countries/:id" element={<CountryDetail />} />
        <Route path="/hr-core/countries/:id/edit" element={<CountryEdit />} />

        {/* Religions */}
        <Route path="/hr-core/religions" element={<Religions />} />
        <Route path="/hr-core/religions/create" element={<ReligionCreate />} />
        <Route path="/hr-core/religions/:id" element={<ReligionDetail />} />
        <Route path="/hr-core/religions/:id/edit" element={<ReligionEdit />} />

        {/* Policies */}
        <Route path="/hr-core/policies" element={<Policies />} />
        <Route path="/hr-core/policies/create" element={<PolicyCreate />} />
        <Route path="/hr-core/policies/:id" element={<PolicyDetail />} />
        <Route path="/hr-core/policies/:id/edit" element={<PolicyEdit />} />

        {/* Shifts */}
        <Route path="/hr-core/shifts" element={<Shifts />} />
        <Route path="/hr-core/shifts/create" element={<ShiftCreate />} />
        <Route path="/hr-core/shifts/:id" element={<ShiftDetail />} />
        <Route path="/hr-core/shifts/:id/edit" element={<ShiftEdit />} />

        {/* Rosters */}
        <Route path="/hr-core/rosters" element={<Rosters />} />
        <Route path="/hr-core/rosters/create" element={<RosterCreate />} />
        <Route path="/hr-core/rosters/:id" element={<RosterDetail />} />
        <Route path="/hr-core/rosters/:id/edit" element={<RosterEdit />} />
        <Route path="/hr-core/rosters/:id/configure-shifts" element={<ConfigureShifts />} />

        {/* Attendance Records */}
        <Route path="/hr-core/attendance" element={<AttendanceRecords />} />
        <Route path="/hr-core/attendance/create" element={<AttendanceRecordCreate />} />
        <Route path="/hr-core/attendance/:id" element={<AttendanceRecordDetail />} />
        <Route path="/hr-core/attendance/:id/edit" element={<AttendanceRecordEdit />} />

        {/* Announcements */}
        <Route path="/hr-core/announcements" element={<Announcements />} />
        <Route
          path="/hr-core/announcements/create"
          element={<AnnouncementCreate />}
        />
        <Route
          path="/hr-core/announcements/:id"
          element={<AnnouncementDetail />}
        />
        <Route
          path="/hr-core/announcements/:id/edit"
          element={<AnnouncementEdit />}
        />

        {/* Rewards */}
        <Route path="/hr-core/rewards" element={<Rewards />} />
        <Route path="/hr-core/rewards/create" element={<RewardCreate />} />
        <Route path="/hr-core/rewards/:id" element={<RewardDetail />} />
        <Route path="/hr-core/rewards/:id/edit" element={<RewardEdit />} />
      </Route>

      {/* Document Management System Routes */}
      <Route
        path="/document-mgmt"
        element={
          <ProtectedRoute>
            <Layout>
              <RouteWithPermission module="documents" action="read">
                <DocumentManagementDashboard />
              </RouteWithPermission>
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/document-mgmt/documents"
        element={
          <ProtectedRoute>
            <Layout>
              <RouteWithPermission module="documents" action="read">
                <Documents />
              </RouteWithPermission>
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/document-mgmt/documents/create"
        element={
          <ProtectedRoute>
            <Layout>
              <RouteWithPermission module="documents" action="create">
                <DocumentCreate />
              </RouteWithPermission>
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/document-mgmt/documents/:id"
        element={
          <ProtectedRoute>
            <Layout>
              <RouteWithPermission module="documents" action="read">
                <DocumentDetail />
              </RouteWithPermission>
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/document-mgmt/templates"
        element={
          <ProtectedRoute>
            <Layout>
              <RouteWithPermission module="documents" action="read">
                <Templates />
              </RouteWithPermission>
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/document-mgmt/extraction"
        element={
          <ProtectedRoute>
            <Layout>
              <RouteWithPermission module="documents" action="read">
                <DocumentExtraction />
              </RouteWithPermission>
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/document-mgmt/statistics"
        element={
          <ProtectedRoute>
            <Layout>
              <RouteWithPermission module="documents" action="read">
                <DocumentStatistics />
              </RouteWithPermission>
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Users Routes */}
      <Route
        path="/users/new"
        element={
          <ProtectedRoute>
            <Layout>
              <UserForm />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/users/:id"
        element={
          <ProtectedRoute>
            <Layout>
              <UserDetails />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/users/:id/edit"
        element={
          <ProtectedRoute>
            <Layout>
              <UserForm />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Protected Routes - Employee Portal - Must come before admin routes to avoid conflicts */}
      <Route
        element={
          <ProtectedRoute>
            <EmployeeLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/employee" element={<EmployeeDashboard />} />
        <Route path="/employee/dashboard" element={<EmployeeDashboard />} />
        <Route path="/employee/attendance" element={<EmployeeAttendance />} />
        <Route path="/employee/shifts" element={<EmployeeShifts />} />
        <Route path="/employee/leaves" element={<EmployeeLeaves />} />
        <Route path="/employee/trainings" element={<EmployeeTrainings />} />
        <Route path="/employee/tasks" element={<EmployeeTasks />} />
        <Route path="/employee/reports" element={<EmployeeReporting />} />
        <Route path="/employee/gratuity" element={<EmployeeGratuity />} />
        <Route path="/employee/promotions" element={<EmployeePromotions />} />
        <Route path="/employee/discipline" element={<EmployeeDiscipline />} />
        <Route path="/employee/payslips" element={<EmployeePayslips />} />
        <Route path="/employee/shift-roster" element={<EmployeeShiftRoster />} />
        <Route path="/employee/leave-roster" element={<EmployeeRoster />} />
        <Route path="/employee/resumption" element={<EmployeeResumption />} />
        <Route path="/employee/profile" element={<EmployeeProfile />} />
        <Route path="/employee/change-password" element={<EmployeeChangePassword />} />
        <Route path="/employee/travel-requests" element={<EmployeeTravelRequest />} />
        <Route path="/employee/advance-salary" element={<EmployeeAdvanceSalaryRequest />} />
        <Route path="/employee/overtime-requests" element={<EmployeeOvertimeRequest />} />
        <Route path="/employee/awards" element={<EmployeeAwards />} />
        <Route path="/employee/projects" element={<EmployeeProjects />} />
        <Route path="/employee/reporting" element={<EmployeeReporting />} />
        <Route path="/employee/gratuity" element={<EmployeeGratuity />} />
        
        {/* Internal Job Application Routes */}
        <Route path="/employee/jobs" element={<EmployeeJobListings />} />
        <Route path="/employee/jobs/:id/apply" element={<InternalJobApplication />} />
        <Route path="/employee/jobs/:id" element={<EmployeeJobDetails />} />
        <Route path="/employee/application-success" element={<EmployeeApplicationSuccess />} />
        <Route path="/employee/applications" element={<EmployeeApplications />} />
        <Route path="/employee/applications/:id" element={<EmployeeApplicationTracking />} />
        {/* <Route path="/employee/application-tracking" element={<EmployeeApplications />} /> */}  

        {/* Tasks Management Routes */}
        <Route path="/personnel/tasks" element={<TasksManagement />} />
        <Route path="/personnel/tasks/create" element={<TasksCreate />} />
        <Route path="/personnel/tasks/:id" element={<TasksDetail />} />
        <Route path="/personnel/tasks/:id/edit" element={<TasksEdit />} />

        {/* KPIs Management Routes */}
        <Route path="/personnel/kpi" element={<KPIManagement />} />
        <Route path="/personnel/kpi/create" element={<KPICreate />} />
        <Route path="/personnel/kpi/:id" element={<KPIDetail />} />
        <Route path="/personnel/kpi/:id/edit" element={<KPIEdit />} />
      </Route>

      {/* Role Management Routes */}
      <Route
        path="/roles/new"
        element={
          <ProtectedRoute>
            <Layout>
              <RoleForm />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/roles/:id"
        element={
          <ProtectedRoute>
            <Layout>
              <RoleDetails />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/roles/:id/edit"
        element={
          <ProtectedRoute>
            <Layout>
              <RoleForm />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* 404 Route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => {
  return (
    <Provider store={store}>
      <Toaster
        position="top-right"
        containerStyle={{
          top: 20,
          right: 20,
        }}
        toastOptions={{
          duration: 4000,
          style: {
            background: "#363636",
            color: "#fff",
            fontSize: "14px",
            padding: "16px",
            borderRadius: "8px",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
            zIndex: 9999,
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: "#4aed88",
              secondary: "#fff",
            },
            style: {
              background: "#10b981",
              color: "#fff",
              zIndex: 9999,
            },
          },
          error: {
            duration: 5000,
            iconTheme: {
              primary: "#ff4b4b",
              secondary: "#fff",
            },
            style: {
              background: "#ef4444",
              color: "#fff",
              zIndex: 9999,
            },
          },
        }}
      />
      <Router>
        <AuthProvider>
          <PermissionsProvider>
            <AppRoutes />
          </PermissionsProvider>
        </AuthProvider>
      </Router>
    </Provider>
  );
};

export default App;
