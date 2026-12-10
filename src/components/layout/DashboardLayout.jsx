import React from "react";
import { Outlet } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./Sidebar";
import PersonnelChatbot from "../chatbot/PersonnelChatbot";

const DashboardLayout = () => {
  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      <div className="flex h-[calc(100vh-64px)]">
        <Sidebar />
        <main className="flex-1 overflow-auto p-6 lg:ml-64">
          <Outlet />
        </main>
      </div>
      {/* Personnel Management Assistant Chatbot - Available on all admin pages */}
      <PersonnelChatbot />
    </div>
  );
};

export default DashboardLayout;
