import React from "react";
import Button from "../../components/shared/Button";

const UsersList = () => {
  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Users</h1>
        <Button to="/users/new" variant="primary">
          New User
        </Button>
      </div>
      <div className="bg-white rounded shadow p-4">
        {/* TODO: Add filter/search and table of users */}
        <p className="text-gray-500">User list will appear here.</p>
      </div>
    </div>
  );
};

export default UsersList;
