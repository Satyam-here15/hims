
import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute.jsx";
import PublicRoute from "./PublicRoute.jsx";

import MainLayout from "../layouts/MainLayout.jsx";

import Login from "../pages/Login.jsx";
import Dashboard from "../pages/Dashboard.jsx";
import Unauthorized from "../pages/Unauthorized.jsx";
import NotFound from "../pages/NotFound.jsx";
import ModulePlaceholder from "../pages/ModulePlaceholder.jsx";

import Patients from "../pages/Patients.jsx";
import PatientProfile from "../pages/PatientProfile.jsx";

import {
  PERMISSIONS,
} from "../utils/permissions.js";

const moduleRoutes = [
  {
    path: "/doctors",
    title: "Doctor Management",
    roles: PERMISSIONS.DOCTORS,
  },
  {
    path: "/appointments",
    title: "Appointment Management",
    roles: PERMISSIONS.APPOINTMENTS,
  },
  {
    path: "/consultations",
    title: "Consultation & Prescription",
    roles: PERMISSIONS.CONSULTATIONS,
  },
  {
    path: "/beds",
    title: "Ward & Bed Management",
    roles: PERMISSIONS.BEDS,
  },
  {
    path: "/admissions",
    title: "IPD Admissions",
    roles: PERMISSIONS.ADMISSIONS,
  },
  {
    path: "/billing",
    title: "Billing & Payments",
    roles: PERMISSIONS.BILLING,
  },
  {
    path: "/discharge",
    title: "Discharge Management",
    roles: PERMISSIONS.DISCHARGE,
  },
  {
    path: "/reports",
    title: "Hospital Reports",
    roles: PERMISSIONS.REPORTS,
  },
];

function AppRoutes() {
  return (
    <Routes>

      {/* Default route */}
      <Route
        path="/"
        element={<Navigate to="/dashboard" replace />}
      />

      {/* Public routes */}
      <Route element={<PublicRoute />}>

        <Route
          path="/login"
          element={<Login />}
        />

      </Route>

      {/* Authentication required */}
      <Route element={<ProtectedRoute />}>

        {/* Unauthorized page without layout */}
        <Route
          path="/unauthorized"
          element={<Unauthorized />}
        />

        {/* Shared hospital layout */}
        <Route element={<MainLayout />}>

          {/* Dashboard */}
          <Route
            element={
              <ProtectedRoute
                allowedRoles={PERMISSIONS.DASHBOARD}
              />
            }
          >

            <Route
              path="/dashboard"
              element={<Dashboard />}
            />

          </Route>

          {/* Patient management */}
          <Route
            element={
              <ProtectedRoute
                allowedRoles={PERMISSIONS.PATIENTS}
              />
            }
          >

            <Route
              path="/patients"
              element={<Patients />}
            />

            <Route
              path="/patients/:id"
              element={<PatientProfile />}
            />

          </Route>

          {/* Remaining hospital modules */}
          {moduleRoutes.map((module) => (

            <Route
              key={module.path}
              element={
                <ProtectedRoute
                  allowedRoles={module.roles}
                />
              }
            >

              <Route
                path={module.path}
                element={
                  <ModulePlaceholder
                    title={module.title}
                  />
                }
              />

            </Route>

          ))}

        </Route>

      </Route>

      {/* Unknown routes */}
      <Route
        path="*"
        element={<NotFound />}
      />

    </Routes>
  );
}

export default AppRoutes;
