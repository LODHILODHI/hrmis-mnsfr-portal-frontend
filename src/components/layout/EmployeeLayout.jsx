import React from "react";
import { Outlet } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { toggleSidebar } from "../../store/slices/uiSlice";
import { Bars3Icon } from "@heroicons/react/24/outline";
import Sidebar from "./Sidebar";

const EmployeeLayout = () => {
  const dispatch = useDispatch();
  const { sidebarOpen } = useSelector((state) => state.ui);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-40">
        <button
          onClick={() => dispatch(toggleSidebar())}
          className="p-2 rounded-md bg-primary-700 text-white hover:bg-primary-800 transition-colors duration-200"
        >
          <Bars3Icon className="h-6 w-6" />
        </button>
      </div>
      
      <div className="flex h-screen">
        <Sidebar />
        <main className="flex-1 overflow-auto p-6 lg:ml-64">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default EmployeeLayout;
