import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import {
  ArrowLeftIcon,
  TrashIcon,
  UserIcon,
  BuildingOfficeIcon,
  CalendarIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  CurrencyDollarIcon,
  ClockIcon,
  DocumentTextIcon,
  UserGroupIcon,
  KeyIcon,
  PhotoIcon,
  ClipboardDocumentListIcon,
} from "@heroicons/react/24/outline";
import { employeeAPI } from "../../../api/employees";
import { departmentAPI } from "../../../api/departments";
import { locationsAPI, religionsAPI, bloodGroupsAPI, countriesAPI } from "../../../api/hrCore";
import { LoadingSpinner, ConfirmDialog , Input, TextArea } from "../../../components/shared";
import {
  BasicInformation,
  PersonalInformation,
  ContractInformation,
  NextOfKin,
  ProfilePicture,
  Documents,
  EmployeeSchedule,
  Timesheet,
  ChangePassword,
  EmploymentHistory,
} from "./components";

const EmployeeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("basic");
  const [deleteDialog, setDeleteDialog] = useState({
    show: false,
    employee: null,
  });
  
  // Form states for different sections
  const [basicFormData, setBasicFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    employeeId: "",
    nationalityId: "",
    contractNo: "",
    gender: "",
    dateOfBirth: "",
    employmentStatus: "active",
    maritalStatus: "",
    locationId: "",
    agency_id: "",
    department_id: "",
    religionId: "",
    bloodGroupId: "",
    citizenshipId: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
  });
  const [basicSaving, setBasicSaving] = useState(false);
  
  // Personal Information form state (Bank Account Information)
  const [personalFormData, setPersonalFormData] = useState({
    bankAccountTitle: "",
    bankAccountNumber: "",
    bankIban: "",
    bankName: "",
    bankSwiftCode: "",
    bankBranchName: "",
    bankBranchCode: "",
  });
  const [personalSaving, setPersonalSaving] = useState(false);
  
  // Contract Information form state
  const [contractFormData, setContractFormData] = useState({
    position: "",
    hireDate: "",
    employmentType: "",
    salary: "",
    gradeId: "",
    payScaleId: "",
    authorityOfAppointment: "",
    dateOfFirstEmployment: "",
    dateOfPresentEmployment: "",
    terminationDate: "",
    terminationReason: "",
    retirementDate: "",
  });
  const [contractSaving, setContractSaving] = useState(false);
  

  

  
  const [departments, setDepartments] = useState([]);
  const [locations, setLocations] = useState([]);
  const [religions, setReligions] = useState([]);
  const [bloodGroups, setBloodGroups] = useState([]);
  const [countries, setCountries] = useState([]);

  const tabs = [
    { id: "basic", name: "Basic Information", icon: UserIcon },
    { id: "personal", name: "Bank Account Information", icon: UserIcon },
    { id: "contract", name: "Contract Information", icon: DocumentTextIcon },
    { id: "employment", name: "Employment History", icon: BuildingOfficeIcon },
    { id: "nextOfKin", name: "Next of Kin", icon: UserGroupIcon },
    { id: "profile", name: "Profile Picture", icon: PhotoIcon },
    { id: "documents", name: "Documents", icon: ClipboardDocumentListIcon },
    { id: "schedule", name: "Work Schedule", icon: ClockIcon },
    { id: "timesheet", name: "Timesheet Agenda", icon: ClockIcon },
    { id: "password", name: "Change Password", icon: KeyIcon },
  ];

  useEffect(() => {
    fetchEmployee();
    fetchDepartments();
    fetchLocations();
    fetchReligions();
    fetchBloodGroups();
    fetchCountries();
  }, [id]);

  const fetchEmployee = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await employeeAPI.getEmployee(id);

      if (!response.data?.employee) {
        setError("Employee not found");
        return;
      }

      const employeeData = response.data.employee;
      setEmployee(employeeData);
      
      // Set basic form data
      setBasicFormData({
        firstName: employeeData.firstName || "",
        lastName: employeeData.lastName || "",
        email: employeeData.email || "",
        phone: employeeData.phone || "",
        employeeId: employeeData.employeeId || "",
        nationalId: employeeData.nationalId || "",
        contractNo: employeeData.contractNo || "",
        gender: employeeData.gender || "",
        dateOfBirth: employeeData.dateOfBirth ? employeeData.dateOfBirth.split('T')[0] : "",
        employmentStatus: employeeData.employmentStatus || "active",
        maritalStatus: employeeData.maritalStatus || "",
        locationId: employeeData.location?.id || employeeData.locationId || "",
        agency_id: employeeData.department?.agency?.id || employeeData.department?.agencyId || "",
        department_id: employeeData.department?.id || employeeData.departmentId || "",
        religionId: employeeData.religion?.id || employeeData.religionId || "",
        bloodGroupId: employeeData.bloodGroup?.id || employeeData.bloodGroupId || "",
        nationalityId: employeeData.nationalityCountry?.id || employeeData.nationalityId || "",
        citizenshipId: employeeData.citizenshipCountry?.id || employeeData.citizenshipId || "",
        address: employeeData.address || "",
        city: employeeData.city || "",
        state: employeeData.state || "",
        postalCode: employeeData.postalCode || "",
      });

      // Set personal form data (Bank Account Information)
      setPersonalFormData({
        bankAccountTitle: employeeData.bankAccountTitle || "",
        bankAccountNumber: employeeData.bankAccountNumber || "",
        bankIban: employeeData.bankIban || "",
        bankName: employeeData.bankName || "",
        bankSwiftCode: employeeData.bankSwiftCode || "",
        bankBranchName: employeeData.bankBranchName || "",
        bankBranchCode: employeeData.bankBranchCode || "",
      });

      // Set contract form data
      setContractFormData({
        position: employeeData.position || "",
        hireDate: employeeData.hireDate ? employeeData.hireDate.split('T')[0] : "",
        employmentType: employeeData.employmentType || "",
        salary: employeeData.salary || "",
        gradeId: employeeData.grade?.id || employeeData.gradeId || "",
        payScaleId: employeeData.payScale?.id || employeeData.payScaleId || "",
        authorityOfAppointment: employeeData.authorityOfAppointment || "",
        dateOfFirstEmployment: employeeData.dateOfFirstEmployment ? employeeData.dateOfFirstEmployment.split('T')[0] : "",
        dateOfPresentEmployment: employeeData.dateOfPresentEmployment ? employeeData.dateOfPresentEmployment.split('T')[0] : "",
        terminationDate: employeeData.terminationDate ? employeeData.terminationDate.split('T')[0] : "",
        terminationReason: employeeData.terminationReason || "",
        retirementDate: employeeData.retirementDate ? employeeData.retirementDate.split('T')[0] : "",
      });



      

    } catch (error) {
      console.error("Error fetching employee:", error);
      if (error.response?.status === 404) {
        setError("Employee not found");
      } else {
        setError("Failed to fetch employee details. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await departmentAPI.getAllDepartments();
      setDepartments(response.data?.data?.departments || response.data?.departments || []);
    } catch (error) {
      console.error("Error fetching departments:", error);
    }
  };


  const fetchLocations = async () => {
    try {
      const response = await locationsAPI.getActive();
      setLocations(response.data?.data?.locations || response.data?.locations || []);
    } catch (error) {
      console.error("Error fetching locations:", error);
    }
  };

  const fetchReligions = async () => {
    try {
      const response = await religionsAPI.getActive();
      setReligions(response.data?.data?.religions || response.data?.religions || []);
    } catch (error) {
      console.error("Error fetching religions:", error);
    }
  };

  const fetchBloodGroups = async () => {
    try {
      const response = await bloodGroupsAPI.getActive();
      setBloodGroups(response.data?.data?.bloodGroups || response.data?.bloodGroups || []);
    } catch (error) {
      console.error("Error fetching blood groups:", error);
    }
  };

  const fetchCountries = async () => {
    try {
      const response = await countriesAPI.getActive();
      setCountries(response.data?.data?.countries || response.data?.countries || []);
    } catch (error) {
      console.error("Error fetching countries:", error);
    }
  };

  const handleBasicFormChange = (e) => {
    const { name, value } = e.target;
    setBasicFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleBasicFormSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setBasicSaving(true);
      
      const updateData = {
        firstName: basicFormData.firstName,
        lastName: basicFormData.lastName,
        email: basicFormData.email,
        phone: basicFormData.phone || null,
        employeeId: basicFormData.employeeId || null,
        nationalId: basicFormData.nationalId || null,
        contractNo: basicFormData.contractNo || null,
        gender: basicFormData.gender || null,
        dateOfBirth: basicFormData.dateOfBirth ? `${basicFormData.dateOfBirth}T00:00:00` : null,
        employmentStatus: basicFormData.employmentStatus,
        maritalStatus: basicFormData.maritalStatus || null,
        locationId: basicFormData.locationId || null,
        agencyId: basicFormData.agency_id || null,
        departmentId: basicFormData.department_id || null,
        religionId: basicFormData.religionId || null,
        bloodGroupId: basicFormData.bloodGroupId || null,
        nationalityId: basicFormData.nationalityId || null,
        citizenshipId: basicFormData.citizenshipId || null,
        address: basicFormData.address || null,
        city: basicFormData.city || null,
        state: basicFormData.state || null,
        postalCode: basicFormData.postalCode || null,
      };

      await employeeAPI.updateEmployee(id, updateData);
      
      // Refresh employee data
      await fetchEmployee();
      
      toast.success("Basic information updated successfully");
    } catch (error) {
      console.error("Error updating basic information:", error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to update basic information. Please try again.");
      }
    } finally {
      setBasicSaving(false);
    }
  };

  const handlePersonalFormChange = (e) => {
    const { name, value } = e.target;
    setPersonalFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePersonalFormSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setPersonalSaving(true);
      
      const updateData = {
        bankAccountTitle: personalFormData.bankAccountTitle || null,
        bankAccountNumber: personalFormData.bankAccountNumber || null,
        bankIban: personalFormData.bankIban || null,
        bankName: personalFormData.bankName || null,
        bankSwiftCode: personalFormData.bankSwiftCode || null,
        bankBranchName: personalFormData.bankBranchName || null,
        bankBranchCode: personalFormData.bankBranchCode || null,
      };

      await employeeAPI.updateEmployee(id, updateData);
      
      // Refresh employee data
      await fetchEmployee();
      
      toast.success("Bank account information updated successfully");
    } catch (error) {
      console.error("Error updating bank account information:", error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to update bank account information. Please try again.");
      }
    } finally {
      setPersonalSaving(false);
    }
  };

  const handleContractFormChange = (e) => {
    const { name, value } = e.target;
    setContractFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleContractFormSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setContractSaving(true);
      
      const updateData = {
        position: contractFormData.position || null,
        hireDate: contractFormData.hireDate ? `${contractFormData.hireDate}T00:00:00` : null,
        employmentType: contractFormData.employmentType || null,
        salary: contractFormData.salary || null,
        gradeId: contractFormData.gradeId || null,
        payScaleId: contractFormData.payScaleId || null,
        authorityOfAppointment: contractFormData.authorityOfAppointment || null,
        dateOfFirstEmployment: contractFormData.dateOfFirstEmployment ? `${contractFormData.dateOfFirstEmployment}T00:00:00` : null,
        dateOfPresentEmployment: contractFormData.dateOfPresentEmployment ? `${contractFormData.dateOfPresentEmployment}T00:00:00` : null,
        terminationDate: contractFormData.terminationDate ? `${contractFormData.terminationDate}T00:00:00` : null,
        terminationReason: contractFormData.terminationReason || null,
        retirementDate: contractFormData.retirementDate ? `${contractFormData.retirementDate}T00:00:00` : null,
      };

      await employeeAPI.updateEmployee(id, updateData);
      
      // Refresh employee data
      await fetchEmployee();
      
      toast.success("Contract information updated successfully");
    } catch (error) {
      console.error("Error updating contract information:", error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to update contract information. Please try again.");
      }
    } finally {
      setContractSaving(false);
    }
  };





  const handleDelete = async () => {
    if (!deleteDialog.employee) return;

    try {
      await employeeAPI.deleteEmployee(deleteDialog.employee.id);
      toast.success("Employee deleted successfully");
      navigate("/personnel/employees");
    } catch (error) {
      console.error("Error deleting employee:", error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to delete employee. Please try again.");
      }
    } finally {
      setDeleteDialog({ show: false, employee: null });
    }
  };

  const renderTabContent = () => {
    if (!employee) return null;

    switch (activeTab) {
      case "basic":
        return (
          <BasicInformation
            basicFormData={basicFormData}
            basicSaving={basicSaving}
            departments={departments}
            locations={locations}
            religions={religions}
            bloodGroups={bloodGroups}
            countries={countries}
            handleBasicFormChange={handleBasicFormChange}
            handleBasicFormSubmit={handleBasicFormSubmit}
          />
        );

      case "personal":
        return (
          <PersonalInformation
            personalFormData={personalFormData}
            personalSaving={personalSaving}
            handlePersonalFormChange={handlePersonalFormChange}
            handlePersonalFormSubmit={handlePersonalFormSubmit}
          />
        );

      case "contract":
        return (
          <ContractInformation
            contractFormData={contractFormData}
            contractSaving={contractSaving}
            employee={employee}
            handleContractFormChange={handleContractFormChange}
            handleContractFormSubmit={handleContractFormSubmit}
          />
        );

      case "employment":
        return <EmploymentHistory employeeId={id} />;

      case "nextOfKin":
        return (
          <NextOfKin
            employeeId={id}
          />
        );

      case "profile":
        return <ProfilePicture employee={employee} onProfilePictureUpdate={fetchEmployee} />;

      

      case "documents":
        return <Documents employeeId={id} />;

      case "schedule":
        return <EmployeeSchedule employeeId={id} />;

      case "timesheet":
        return <Timesheet />;

      case "password":
        return <ChangePassword />;

      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="mb-4">
              <UserIcon className="mx-auto h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {error || "Employee not found"}
            </h3>
            <p className="text-sm text-gray-500 mb-6">
              {error === "Employee not found"
                ? "The employee you're looking for doesn't exist or has been removed."
                : "There was an error loading the employee details."}
            </p>
            <div className="flex justify-center space-x-3">
              <Link
                to="/personnel/employees"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                <ArrowLeftIcon className="h-4 w-4 mr-2" />
                Back to Employees
              </Link>
              {error && (
                <button
                  onClick={fetchEmployee}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  Try Again
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Link
                to="/personnel/employees"
                className="mr-4 p-2 text-gray-400 hover:text-gray-600"
              >
                <ArrowLeftIcon className="h-5 w-5" />
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {employee.firstName} {employee.lastName}
                </h1>
                <p className="mt-2 text-gray-600">
                  Employee ID: {employee.employeeId || "Not assigned"}
                </p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() =>
                  setDeleteDialog({ show: true, employee: employee })
                }
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
              >
                <TrashIcon className="h-4 w-4 mr-2" />
                Delete
              </button>
            </div>
          </div>
        </div>

        {/* Main Content with Sidebar */}
        <div className="flex gap-8">
          {/* Sidebar */}
          <div className="w-64 flex-shrink-0">
            <div className="bg-white shadow rounded-lg">
              <div className="p-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">
                  Employee Details
                </h3>
              </div>
              <nav className="p-2">
                <ul className="space-y-1">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <li key={tab.id}>
                        <button
                          onClick={() => setActiveTab(tab.id)}
                          className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                            activeTab === tab.id
                              ? "bg-blue-100 text-blue-700"
                              : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                          }`}
                        >
                          <Icon className="h-4 w-4 mr-3" />
                          {tab.name}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1">{renderTabContent()}</div>
        </div>

        {/* Delete Confirmation Dialog */}
        <ConfirmDialog
          isOpen={deleteDialog.show}
          onClose={() => setDeleteDialog({ show: false, employee: null })}
          onConfirm={handleDelete}
          title="Delete Employee"
          message={`Are you sure you want to delete ${deleteDialog.employee?.firstName} ${deleteDialog.employee?.lastName}? This action cannot be undone.`}
          confirmText="Delete"
          confirmColor="red"
        />
      </div>
    </div>
  );
};

export default EmployeeDetail;
