import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { EyeIcon, EyeSlashIcon, UserIcon, CogIcon } from "@heroicons/react/24/outline";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import {
  loginStart,
  loginSuccess,
  loginFailure,
} from "../../../store/slices/authSlice";
import { authAPI } from "../../../api";
import logo from "/assets/images/mnfsr-logo.jpg";

const loginSchema = Yup.object().shape({
  email: Yup.string()
    .email("Invalid email address")
    .required("Email is required"),
  password: Yup.string()
    .min(8, "Password must be at least 8 characters")
    .required("Password is required"),
});

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.auth);
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState("employee");

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      dispatch(loginStart());

      let response;
      if (activeTab === "employee") {
        response = await authAPI.employeeLogin(values);
      } else {
        response = await authAPI.login(values);
      }

      if (response.user.mfaEnabled) {
        dispatch(loginSuccess(response));
        navigate("/mfa-verify");
      } else if (
        response.isFirstTime &&
        ["system", "hybrid"].includes(response.user.role?.type)
      ) {
        dispatch(loginSuccess(response));
        toast.success("Login successful! Please set your password.");
        navigate("/set-first-time-password", { replace: true });
      } else {
        dispatch(loginSuccess(response));
        toast.success("Login successful!");

        const isAdmin = ["system", "hybrid"].includes(response.user.role?.type);
        const defaultPath = isAdmin ? "/dashboard" : "/employee";
        const from = location.state?.from?.pathname || defaultPath;
        navigate(from, { replace: true });
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        "Login failed. Please check your credentials.";
      dispatch(loginFailure(errorMessage));
      toast.error(errorMessage);
      console.error("Login error:", error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-gray-100">
      {/* Left brand panel */}
      <div className="relative lg:w-[48%] bg-primary-900 text-white px-8 py-10 lg:px-12 lg:py-14 flex flex-col justify-between overflow-hidden">
        <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_20%_20%,#2f8058_0%,transparent_45%),radial-gradient(circle_at_80%_70%,#145239_0%,transparent_40%)]" />
        <div className="relative z-10">
          <p className="text-xs tracking-[0.2em] uppercase text-primary-200">
            Ministry of National Food Security &amp; Research
          </p>
          <h1 className="mt-3 text-3xl sm:text-4xl font-serif font-bold leading-tight">
            MNFSR Personnel System
          </h1>
          <p className="mt-3 text-sm text-primary-100 max-w-md">
            Official personnel information management for the Ministry of
            National Food Security &amp; Research, Government of Pakistan.
          </p>
          <p className="mt-2 text-sm text-primary-200/90">
            Secure access for employees and system administrators.
          </p>
        </div>

        <div className="relative z-10 flex-1 flex items-center justify-center py-10">
          <img
            src={logo}
            alt="MNFSR Official Seal"
            className="w-48 h-48 sm:w-64 sm:h-64 rounded-full object-cover shadow-2xl ring-4 ring-white/20"
          />
        </div>

        <p className="relative z-10 text-xs text-primary-300">
          © {new Date().getFullYear()} MNFSR — Personnel Information System
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 space-y-6 border border-primary-100">
          <div className="flex justify-center">
            <img
              src={logo}
              alt="MNFSR"
              className="w-14 h-14 rounded-full object-cover ring-2 ring-primary-200"
            />
          </div>

          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900">Sign in</h2>
            <p className="mt-1 text-sm text-gray-600">
              MNFSR Personnel Information System — secure access
            </p>
          </div>

          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab("employee")}
              className={`flex-1 flex items-center justify-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === "employee"
                  ? "bg-white text-primary-700 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <UserIcon className="h-4 w-4 mr-2" />
              Employee Login
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("system")}
              className={`flex-1 flex items-center justify-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === "system"
                  ? "bg-white text-primary-700 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <CogIcon className="h-4 w-4 mr-2" />
              System Login
            </button>
          </div>

          <p className="text-center text-sm text-gray-600">
            {activeTab === "employee"
              ? "Access your employee portal and manage your information"
              : "Access administrative functions and system management"}
          </p>

          <Formik
            initialValues={{ email: "", password: "" }}
            validationSchema={loginSchema}
            onSubmit={handleSubmit}
          >
            {({ errors, touched, isSubmitting }) => (
              <Form className="space-y-5">
                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Email address
                  </label>
                  <Field
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    className={`appearance-none block w-full px-4 py-2.5 border ${
                      errors.email && touched.email
                        ? "border-red-300 focus:ring-red-500 focus:border-red-500"
                        : "border-gray-300 focus:ring-primary-500 focus:border-primary-500"
                    } rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-0 sm:text-sm`}
                    placeholder="Enter your email"
                  />
                  {errors.email && touched.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Field
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      className={`appearance-none block w-full px-4 py-2.5 border ${
                        errors.password && touched.password
                          ? "border-red-300 focus:ring-red-500 focus:border-red-500"
                          : "border-gray-300 focus:ring-primary-500 focus:border-primary-500"
                      } rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-0 sm:text-sm`}
                      placeholder="Enter your password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? (
                        <EyeSlashIcon className="h-5 w-5" />
                      ) : (
                        <EyeIcon className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                  {errors.password && touched.password && (
                    <p className="mt-1 text-sm text-red-600">{errors.password}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || loading}
                  className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-60"
                >
                  {isSubmitting || loading
                    ? "Signing in..."
                    : `Sign in as ${
                        activeTab === "employee" ? "Employee" : "System User"
                      }`}
                </button>

                <p className="text-center text-xs text-gray-500">
                  {activeTab === "employee"
                    ? "Use your employee email and password provided by HR"
                    : "Use your system administrator credentials"}
                </p>
              </Form>
            )}
          </Formik>
        </div>

        <p className="mt-6 text-xs tracking-[0.18em] uppercase text-gray-500 font-medium">
          Powered by MNFSR
        </p>
      </div>
    </div>
  );
};

export default Login;
