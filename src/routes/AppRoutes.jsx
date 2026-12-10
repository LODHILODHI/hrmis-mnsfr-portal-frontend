import React, { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "../components/layout/Layout";
import ProtectedRoute from "./ProtectedRoute";

// Lazy load pages for code splitting
const Login = lazy(() => import("../pages/auth/Login"));
const ForgotPassword = lazy(() => import("../pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("../pages/auth/ResetPassword"));
const MFA = lazy(() => import("../pages/auth/MFA"));
const Dashboard = lazy(() => import("../pages/dashboard/index"));
const Users = lazy(() => import("../pages/users/UsersList"));
const Roles = lazy(() => import("../pages/roles/Roles"));
const Settings = lazy(() => import("../pages/settings/Settings"));
const Notifications = lazy(() =>
  import("../pages/notifications/Notifications")
);

// Job Management Pages - Job Inventory
const JobInventoryIndex = lazy(() => import("../pages/JobMgmt/job-inventory"));
const JobInventoryCreate = lazy(() =>
  import("../pages/JobMgmt/job-inventory/Create")
);
const JobInventoryDetail = lazy(() =>
  import("../pages/JobMgmt/job-inventory/Detail")
);
const JobInventoryEdit = lazy(() =>
  import("../pages/JobMgmt/job-inventory/Edit")
);

// Job Management Pages - Jobs
const JobsIndex = lazy(() => import("../pages/JobMgmt/jobs"));
const JobsCreate = lazy(() => import("../pages/JobMgmt/jobs/Create"));
const JobsDetail = lazy(() => import("../pages/JobMgmt/jobs/Detail"));
const JobsEdit = lazy(() => import("../pages/JobMgmt/jobs/Edit"));

// Job Management Pages - Applications
const ApplicationsIndex = lazy(() => import("../pages/JobMgmt/applications"));
const ApplicationsCreate = lazy(() =>
  import("../pages/JobMgmt/applications/Create")
);
const ApplicationsDetail = lazy(() =>
  import("../pages/JobMgmt/applications/Detail")
);
const ApplicationsEdit = lazy(() =>
  import("../pages/JobMgmt/applications/Edit")
);

// Job Management Pages - Shortlists
const ShortlistsIndex = lazy(() => import("../pages/JobMgmt/shortlists"));
const ShortlistsCreate = lazy(() =>
  import("../pages/JobMgmt/shortlists/Create")
);
const ShortlistsDetail = lazy(() =>
  import("../pages/JobMgmt/shortlists/Detail")
);
const ShortlistsEdit = lazy(() => import("../pages/JobMgmt/shortlists/Edit"));

// Job Management Pages - Interviews
const InterviewsIndex = lazy(() => import("../pages/JobMgmt/interviews"));
const InterviewPanelsCreate = lazy(() =>
  import("../pages/JobMgmt/interviews/panels/Create")
);
const InterviewPanelsDetail = lazy(() =>
  import("../pages/JobMgmt/interviews/panels/Detail")
);
const InterviewPanelsEdit = lazy(() =>
  import("../pages/JobMgmt/interviews/panels/Edit")
);
const InterviewResultsCreate = lazy(() =>
  import("../pages/JobMgmt/interviews/results/Create")
);
const InterviewResultsDetail = lazy(() =>
  import("../pages/JobMgmt/interviews/results/Detail")
);
const InterviewResultsEdit = lazy(() =>
  import("../pages/JobMgmt/interviews/results/Edit")
);

// Job Management Pages - Memos
const MemosIndex = lazy(() => import("../pages/JobMgmt/memos"));
const MemosCreate = lazy(() => import("../pages/JobMgmt/memos/Create"));
const MemosDetail = lazy(() => import("../pages/JobMgmt/memos/Detail"));
const MemosEdit = lazy(() => import("../pages/JobMgmt/memos/Edit"));

// Job Management Pages - Offers
const OffersIndex = lazy(() => import("../pages/JobMgmt/offers"));
const OffersCreate = lazy(() => import("../pages/JobMgmt/offers/Create"));
const OffersDetail = lazy(() => import("../pages/JobMgmt/offers/Detail"));
const OffersEdit = lazy(() => import("../pages/JobMgmt/offers/Edit"));

// Personnel Management Pages
const EmployeesIndex = lazy(() => import("../pages/personnel/employees"));
const EmployeeRolesIndex = lazy(() => import("../pages/personnel/employee-roles"));
const AttendanceIndex = lazy(() => import("../pages/personnel/attendance"));
const LeaveIndex = lazy(() => import("../pages/personnel/leave"));
const PayrollIndex = lazy(() => import("../pages/personnel/payroll"));
const PerformanceIndex = lazy(() => import("../pages/personnel/performance"));

// Employee Pages
const EmployeeDashboard = lazy(() => import("../pages/employee/Dashboard"));
const EmployeeAttendance = lazy(() => import("../pages/employee/Attendance"));
const EmployeeShifts = lazy(() => import("../pages/employee/Shifts"));
const EmployeeLeaves = lazy(() => import("../pages/employee/Leaves"));
const EmployeeTrainings = lazy(() => import("../pages/employee/Trainings"));
const EmployeeTasks = lazy(() => import("../pages/employee/Tasks"));
const EmployeeReporting = lazy(() => import("../pages/employee/Reporting"));
const EmployeeGratuity = lazy(() => import("../pages/employee/Gratuity"));
const EmployeePromotions = lazy(() => import("../pages/employee/Promotions"));
const EmployeeDiscipline = lazy(() => import("../pages/employee/Discipline"));
const EmployeePayslips = lazy(() => import("../pages/employee/Payslips"));
const EmployeeRoster = lazy(() => import("../pages/employee/Roster"));
const EmployeeResumption = lazy(() => import("../pages/employee/Resumption"));
const EmployeeTravelRequest = lazy(() => import("../pages/employee/TravelRequest"));
const EmployeeAdvanceSalaryRequest = lazy(() => import("../pages/employee/AdvanceSalaryRequest"));
const EmployeeOvertimeRequest = lazy(() => import("../pages/employee/OvertimeRequest"));
const EmployeeAwards = lazy(() => import("../pages/employee/Awards"));
const EmployeeProjects = lazy(() => import("../pages/employee/Projects"));

// Employee Job Management Pages
const EmployeeJobListings = lazy(() => import("../pages/employee/JobListings"));
const EmployeeJobDetails = lazy(() => import("../pages/employee/JobDetails"));
const EmployeeJobApplication = lazy(() => import("../pages/employee/JobApplication"));
const EmployeeApplications = lazy(() => import("../pages/employee/Applications"));
const EmployeeApplicationTracking = lazy(() => import("../pages/employee/ApplicationTracking"));
const EmployeeApplicationSuccess = lazy(() => import("../pages/employee/ApplicationSuccess"));

// Projects & KPI Management Pages
const ProjectsIndex = lazy(() => import("../pages/personnel/projects"));
const ProjectsCreate = lazy(() => import("../pages/personnel/projects/Create"));
const ProjectsDetail = lazy(() => import("../pages/personnel/projects/Detail"));
const ProjectsEdit = lazy(() => import("../pages/personnel/projects/Edit"));
const TasksIndex = lazy(() => import("../pages/personnel/tasks"));
const TasksCreate = lazy(() => import("../pages/personnel/tasks/Create"));
const TasksDetail = lazy(() => import("../pages/personnel/tasks/Detail"));
const TasksEdit = lazy(() => import("../pages/personnel/tasks/Edit"));
const KPIIndex = lazy(() => import("../pages/personnel/kpi"));

// HR Core Management Pages
const RewardsIndex = lazy(() => import("../pages/hrCore/rewards"));
const RewardsCreate = lazy(() => import("../pages/hrCore/rewards/Create"));
const RewardsDetail = lazy(() => import("../pages/hrCore/rewards/Detail"));
const RewardsEdit = lazy(() => import("../pages/hrCore/rewards/Edit"));

// Training & Development Pages
const TrainingIndex = lazy(() => import("../pages/personnel/training"));
const TrainingCoursesCreate = lazy(() => import("../pages/personnel/training/courses/Create"));
const TrainingCoursesDetail = lazy(() => import("../pages/personnel/training/courses/Detail"));
const TrainingCoursesEdit = lazy(() => import("../pages/personnel/training/courses/Edit"));
const TrainingSessionsCreate = lazy(() => import("../pages/personnel/training/sessions/Create"));
const TrainingSessionsDetail = lazy(() => import("../pages/personnel/training/sessions/Detail"));
const TrainingSessionsEdit = lazy(() => import("../pages/personnel/training/sessions/Edit"));

// Disciplinary Management Pages
const DisciplinaryIndex = lazy(() => import("../pages/personnel/disciplinary"));
const DisciplinaryCreate = lazy(() => import("../pages/personnel/disciplinary/Create"));
const DisciplinaryDetail = lazy(() => import("../pages/personnel/disciplinary/Detail"));
const DisciplinaryEdit = lazy(() => import("../pages/personnel/disciplinary/Edit"));

const NotFound = lazy(() => import("../pages/error/NotFound"));
const Unauthorized = lazy(() => import("../pages/error/Unauthorized"));

const AppRoutes = () => (
  <Suspense fallback={<div className="text-center py-12">Loading...</div>}>
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route path="/mfa" element={<MFA />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />

          {/* Job Management Routes - Job Inventory with new structure */}
          <Route path="job-inventory" element={<JobInventoryIndex />} />
          <Route path="job-inventory/create" element={<JobInventoryCreate />} />
          <Route path="job-inventory/:id" element={<JobInventoryDetail />} />
          <Route path="job-inventory/:id/edit" element={<JobInventoryEdit />} />

          {/* Job Management Routes - Jobs with new structure */}
          <Route path="jobs" element={<JobsIndex />} />
          <Route path="jobs/create" element={<JobsCreate />} />
          <Route path="jobs/:id" element={<JobsDetail />} />
          <Route path="jobs/:id/edit" element={<JobsEdit />} />

          {/* Job Management Routes - Applications with new structure */}
          <Route path="applications" element={<ApplicationsIndex />} />
          <Route path="applications/create" element={<ApplicationsCreate />} />
          <Route path="applications/:id" element={<ApplicationsDetail />} />
          <Route path="applications/:id/edit" element={<ApplicationsEdit />} />

          {/* Job Management Routes - Shortlists with new structure */}
          <Route path="shortlists" element={<ShortlistsIndex />} />
          <Route path="shortlists/create" element={<ShortlistsCreate />} />
          <Route path="shortlists/:id" element={<ShortlistsDetail />} />
          <Route path="shortlists/:id/edit" element={<ShortlistsEdit />} />

          {/* Job Management Routes - Interviews with new structure */}
          <Route path="interviews" element={<InterviewsIndex />} />
          <Route
            path="interviews/panels/create"
            element={<InterviewPanelsCreate />}
          />
          <Route
            path="interviews/panels/:id"
            element={<InterviewPanelsDetail />}
          />
          <Route
            path="interviews/panels/:id/edit"
            element={<InterviewPanelsEdit />}
          />
          <Route
            path="interviews/results/create"
            element={<InterviewResultsCreate />}
          />
          <Route
            path="interviews/results/:id"
            element={<InterviewResultsDetail />}
          />
          <Route
            path="interviews/results/:id/edit"
            element={<InterviewResultsEdit />}
          />

          {/* Job Management Routes - Memos with new structure */}
          <Route path="memos" element={<MemosIndex />} />
          <Route path="memos/create" element={<MemosCreate />} />
          <Route path="memos/:id" element={<MemosDetail />} />
          <Route path="memos/:id/edit" element={<MemosEdit />} />

          {/* Job Management Routes - Offers with new structure */}
          <Route path="offers" element={<OffersIndex />} />
          <Route path="offers/create" element={<OffersCreate />} />
          <Route path="offers/:id" element={<OffersDetail />} />
          <Route path="offers/:id/edit" element={<OffersEdit />} />

          {/* Personnel Management Routes */}
          <Route path="personnel/employees" element={<EmployeesIndex />} />
          <Route path="personnel/employee-roles" element={<EmployeeRolesIndex />} />
          <Route path="personnel/attendance" element={<AttendanceIndex />} />
          <Route path="personnel/leave" element={<LeaveIndex />} />
          <Route path="personnel/payroll" element={<PayrollIndex />} />
          <Route path="personnel/performance" element={<PerformanceIndex />} />

          {/* Projects Management Routes */}
          <Route path="personnel/projects" element={<ProjectsIndex />} />
          <Route path="personnel/projects/create" element={<ProjectsCreate />} />
          <Route path="personnel/projects/:id" element={<ProjectsDetail />} />
          <Route path="personnel/projects/:id/edit" element={<ProjectsEdit />} />
          
          {/* Tasks Management Routes */}
          <Route path="personnel/tasks" element={<TasksIndex />} />
          <Route path="personnel/tasks/create" element={<TasksCreate />} />
          <Route path="personnel/tasks/:id" element={<TasksDetail />} />
          <Route path="personnel/tasks/:id/edit" element={<TasksEdit />} />
          
          {/* KPI Management Routes */}
          <Route path="personnel/kpi" element={<KPIIndex />} />

          {/* Training & Development Routes */}
          <Route path="personnel/training" element={<TrainingIndex />} />
          <Route path="personnel/training/courses/create" element={<TrainingCoursesCreate />} />
          <Route path="personnel/training/courses/:id" element={<TrainingCoursesDetail />} />
          <Route path="personnel/training/courses/:id/edit" element={<TrainingCoursesEdit />} />
          <Route path="personnel/training/sessions/create" element={<TrainingSessionsCreate />} />
          <Route path="personnel/training/sessions/:id" element={<TrainingSessionsDetail />} />
          <Route path="personnel/training/sessions/:id/edit" element={<TrainingSessionsEdit />} />

          {/* Disciplinary Management Routes */}
          <Route path="personnel/disciplinary" element={<DisciplinaryIndex />} />
          <Route path="personnel/disciplinary/create" element={<DisciplinaryCreate />} />
          <Route path="personnel/disciplinary/:id" element={<DisciplinaryDetail />} />
          <Route path="personnel/disciplinary/:id/edit" element={<DisciplinaryEdit />} />

          {/* HR Core Management Routes */}
          <Route path="hr-core/rewards" element={<RewardsIndex />} />
          <Route path="hr-core/rewards/create" element={<RewardsCreate />} />
          <Route path="hr-core/rewards/:id" element={<RewardsDetail />} />
          <Route path="hr-core/rewards/:id/edit" element={<RewardsEdit />} />

          {/* Employee Routes */}
          <Route path="employee" element={<Navigate to="/employee/dashboard" replace />} />
          <Route path="employee/dashboard" element={<EmployeeDashboard />} />
          <Route path="employee/attendance" element={<EmployeeAttendance />} />
          <Route path="employee/shifts" element={<EmployeeShifts />} />
          <Route path="employee/leaves" element={<EmployeeLeaves />} />
          <Route path="employee/travel-requests" element={<EmployeeTravelRequest />} />
          <Route path="employee/advance-salary" element={<EmployeeAdvanceSalaryRequest />} />
          <Route path="employee/overtime-requests" element={<EmployeeOvertimeRequest />} />
          <Route path="employee/trainings" element={<EmployeeTrainings />} />
          <Route path="employee/tasks" element={<EmployeeTasks />} />
          <Route path="employee/projects" element={<EmployeeProjects />} />
          <Route path="employee/awards" element={<EmployeeAwards />} />
          <Route path="employee/reporting" element={<EmployeeReporting />} />
          <Route path="employee/gratuity" element={<EmployeeGratuity />} />
          <Route path="employee/promotions" element={<EmployeePromotions />} />
          <Route path="employee/discipline" element={<EmployeeDiscipline />} />
          <Route path="employee/payslips" element={<EmployeePayslips />} />
          <Route path="employee/roster" element={<EmployeeRoster />} />
          <Route path="employee/resumption" element={<EmployeeResumption />} />

          {/* Employee Job Management Routes */}
          <Route path="employee/jobs" element={<EmployeeJobListings />} />
          <Route path="employee/jobs/:id" element={<EmployeeJobDetails />} />
          <Route path="employee/jobs/:id/apply" element={<EmployeeJobApplication />} />
          <Route path="employee/applications" element={<EmployeeApplications />} />
          <Route path="employee/applications/:id" element={<EmployeeApplicationTracking />} />
          <Route path="employee/application-success" element={<EmployeeApplicationSuccess />} />

          {/* Admin Routes */}
          <Route path="users" element={<Users />} />
          <Route path="roles" element={<Roles />} />
          <Route path="settings" element={<Settings />} />
          <Route path="notifications" element={<Notifications />} />
        </Route>
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  </Suspense>
);

export default AppRoutes;
