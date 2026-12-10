import React, { Fragment, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Menu, Transition } from "@headlessui/react";
import { Tooltip, NotificationDropdown } from "../shared";
import {
  UserCircleIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
} from "@heroicons/react/24/outline";
import logo from "../../assets/mnfsr-logo.jpg";
import { logout } from "../../store/slices/authSlice";
import { authAPI } from "../../api";
import { toast } from "react-hot-toast";

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [logoError, setLogoError] = useState(false);

  const handleLogout = async () => {
    try {
      // Call logout API
      await authAPI.logout();

      // Clear auth state from Redux
      dispatch(logout());

      // Clear any stored data
      localStorage.clear();
      sessionStorage.clear();

      // Show success message
      toast.success("Successfully logged out");

      // Navigate to login page
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Failed to logout. Please try again.");
    }
  };

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  return (
    <header className="bg-primary-900 w-full shadow-lg border-b border-primary-800 relative z-[99]">
      <div className="px-6">
        <div className="flex justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center gap-3">
              {!logoError ? (
                <img
                  className="h-10 w-10 rounded-full object-cover ring-2 ring-white/30"
                  src={logo}
                  alt="MNFSR"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <div className="h-10 w-10 bg-gradient-to-r from-primary-600 to-primary-700 rounded-full flex items-center justify-center text-white font-bold shadow-lg">
                  M
                </div>
              )}
              <div className="hidden sm:block leading-tight">
                <p className="text-[10px] tracking-[0.16em] uppercase text-primary-200">
                  MNFSR
                </p>
                <p className="text-sm font-semibold text-white">
                  Personnel Information System
                </p>
              </div>
            </div>
          </div>

          {/* Right side elements */}
          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <NotificationDropdown />

            {/* User dropdown */}
            <Tooltip content="Open user menu">
              <Menu as="div" className="relative">
                <Menu.Button className="flex items-center max-w-xs rounded-xl bg-white/10 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 focus:ring-offset-2 focus:ring-offset-primary-900 hover:bg-white/20 transition-all duration-200">
                  <span className="sr-only">Open user menu</span>
                  <div className="h-8 w-8 rounded-lg bg-gradient-to-r from-primary-500 to-primary-600 flex items-center justify-center text-white font-semibold shadow-md">
                    {getInitials(user?.name)}
                  </div>
                  <span className="ml-2 text-sm font-medium text-white hidden sm:block">
                    {user?.name}
                  </span>
                </Menu.Button>

                <Transition
                  as={Fragment}
                  enter="transition ease-out duration-200"
                  enterFrom="transform opacity-0 scale-95"
                  enterTo="transform opacity-100 scale-100"
                  leave="transition ease-in duration-150"
                  leaveFrom="transform opacity-100 scale-100"
                  leaveTo="transform opacity-0 scale-95"
                >
                  <Menu.Items className="absolute right-0 z-10 mt-3 w-56 origin-top-right rounded-xl bg-white py-2 shadow-2xl ring-1 ring-black ring-opacity-5 focus:outline-none border border-gray-200">
                    <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-gray-100 rounded-t-xl">
                      <p className="text-sm font-semibold text-gray-900">
                        {user?.name}
                      </p>
                      <p className="text-sm text-gray-600 truncate">
                        {user?.email}
                      </p>
                    </div>

                    <Menu.Item>
                      {({ active }) => (
                        <button
                          onClick={() => navigate("/profile")}
                          className={`${
                            active ? "bg-gradient-to-r from-primary-50 to-primary-100 text-primary-700" : "text-gray-700"
                          } flex w-full items-center px-4 py-3 text-sm transition-all duration-200`}
                        >
                          <UserCircleIcon className="mr-3 h-5 w-5 text-gray-400" />
                          Your Profile
                        </button>
                      )}
                    </Menu.Item>

                    <Menu.Item>
                      {({ active }) => (
                        <button
                          onClick={() => navigate("/settings")}
                          className={`${
                            active ? "bg-gradient-to-r from-primary-50 to-primary-100 text-primary-700" : "text-gray-700"
                          } flex w-full items-center px-4 py-3 text-sm transition-all duration-200`}
                        >
                          <Cog6ToothIcon className="mr-3 h-5 w-5 text-gray-400" />
                          Settings
                        </button>
                      )}
                    </Menu.Item>

                    <div className="border-t border-gray-100 my-1" />

                    <Menu.Item>
                      {({ active }) => (
                        <button
                          onClick={handleLogout}
                          className={`${
                            active ? "bg-gradient-to-r from-red-50 to-red-100 text-red-700" : "text-red-600"
                          } flex w-full items-center px-4 py-3 text-sm transition-all duration-200`}
                        >
                          <ArrowRightOnRectangleIcon className="mr-3 h-5 w-5 text-red-400" />
                          Sign out
                        </button>
                      )}
                    </Menu.Item>
                  </Menu.Items>
                </Transition>
              </Menu>
            </Tooltip>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
