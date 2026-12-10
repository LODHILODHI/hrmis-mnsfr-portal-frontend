# 🚀 Personnel Management System - Frontend

This is the frontend for the Personnel Management System, a responsive and user-friendly interface built with React, Redux, and Tailwind CSS.

## ✨ Features

- **Dashboard**: An overview of key metrics and recent activity.
- **Secure Login**: JWT-based authentication with session persistence.
- **Personnel Management**: View, filter, and sort both internal and external personnel records.
- **User & Role Management**: Interfaces for managing users and their permissions.
- **Job Management**: Modules for handling job postings, inventory, and applications.
- **Organizational Structure**: Manage ministries, agencies, and departments.
- **Reporting**: View and generate reports.
- **Responsive Design**: A clean, modern UI that works on all screen sizes.
- **Toast Notifications**: Provides user feedback for actions.

## 💻 Tech Stack

### Core Technologies

- React (v18.x)
- React Router (v6.x)
- Redux Toolkit (v2.x)
- Tailwind CSS (v3.x)
- Vite
- Axios
- Formik & Yup for form handling
- Heroicons for the icon set

### Key Dependencies (from package.json)

```json
{
  "dependencies": {
    "@headlessui/react": "^1.7.18",
    "@heroicons/react": "^2.1.1",
    "@reduxjs/toolkit": "^2.2.1",
    "@tailwindcss/forms": "^0.5.7",
    "axios": "^1.6.8",
    "formik": "^2.4.5",
    "moment": "^2.30.1",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-hot-toast": "^2.4.1",
    "react-query": "^3.39.3",
    "react-redux": "^9.1.0",
    "react-router-dom": "^6.22.3",
    "yup": "^1.4.0"
  }
}
```

## 📂 Project Structure

```bash
Personnel-frontend/
│── public/                 # Static assets
│── src/
│   │── api/                # API request functions (axios)
│   │── assets/             # Images, logos, etc.
│   │── components/         # Shared and feature-specific React components
│   │   ├── layout/
│   │   └── shared/
│   │── context/            # React context providers (e.g., AuthContext)
│   │── pages/              # Top-level page components for each route
│   │   ├── auth/
│   │   ├── admin/
│   │   ├── JobMgmt/
│   │   ├── external/
│   │   └── ...
│   │── store/              # Redux Toolkit store configuration
│   │   └── slices/         # Redux state slices (auth, UI, etc.)
│   │── utils/              # Utility functions
│   │── App.jsx             # Main component with routing
│   │── index.css           # Global styles
│   └── main.jsx            # Application entry point
│── tailwind.config.js      # Tailwind CSS configuration
│── vite.config.js          # Vite configuration
└── package.json            # Project dependencies and scripts
```

## ⚙️ Setup & Installation

### 1️⃣ Install Dependencies

```sh
npm install
```

### 2️⃣ Configure Environment Variables

Create a `.env` file in the root directory. Add the URL for your running backend instance.

```env
VITE_API_URL=http://localhost:5001/api
```

### 3️⃣ Run the Development Server

```sh
npm run dev
```

The application will be available at `http://localhost:5173` (or another port if 5173 is in use).

### 4️⃣ Build for Production

To create a production-ready build:

```sh
npm run build
```

The optimized files will be located in the `dist/` directory.

## 🔄 State Management

The application uses **Redux Toolkit** for predictable and centralized state management.

- **Store**: The single source of truth is configured in `src/store/index.js`.
- **Slices**: The state is organized into "slices," each handling a specific feature (e.g., `authSlice`, `uiSlice`). Slices contain the reducers and actions for their part of the state.
- **Usage**: Components use the `useSelector` hook to read data from the store and the `useDispatch` hook to dispatch actions (e.g., logging in a user, toggling the sidebar).
- **Async Thunks**: Asynchronous logic, like fetching user data after a page load, is handled with `createAsyncThunk`.
