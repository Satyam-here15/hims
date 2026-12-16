
import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
// import Consultations from "../pages/Consultations";
import ProtectedRoute from "./ProtectedRoute.jsx";
import PublicRoute from "./PublicRoute.jsx";
import Discharge from "../pages/Discharge";
import Consultations from "../pages/Consultations";
import MainLayout from "../layouts/MainLayout.jsx";
import Beds from "../pages/Beds";
import Admissions from "../pages/Admissions";
import Billing from "../pages/Billing";
import Login from "../pages/Login.jsx";
import Dashboard from "../pages/Dashboard.jsx";
import Unauthorized from "../pages/Unauthorized.jsx";
import NotFound from "../pages/NotFound.jsx";
import ModulePlaceholder from "../pages/ModulePlaceholder.jsx";

import Patients from "../pages/Patients.jsx";
import PatientProfile from "../pages/PatientProfile.jsx";
import Doctors from "../pages/Doctors.jsx";
import Appointments from "../pages/Appointments.jsx";

import { PERMISSIONS } from "../utils/permissions.js";

const moduleRoutes = [
  
];

function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to="/dashboard" replace />}
      />

      <Route element={<PublicRoute />}>
        <Route path="/login" element={<Login />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route
          path="/unauthorized"
          element={<Unauthorized />}
        />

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
  element={
    <ProtectedRoute
      allowedRoles={PERMISSIONS.DISCHARGE}
    />
  }
>
<Route
  element={
    <ProtectedRoute
      allowedRoles={PERMISSIONS.REPORTS}
    />
  }
>
  <Route
    path="/reports"
    element={<Navigate to="/billing" replace />}
  />
</Route>
  <Route
    path="/discharge"
    element={<Discharge />}
  />
</Route>
          <Route
  element={
    <ProtectedRoute
      allowedRoles={PERMISSIONS.BILLING}
    />
  }
>
  <Route path="/billing" element={<Billing />} />
</Route>
            <Route
              path="/dashboard"
              element={<Dashboard />}
            />
          </Route>

          {/* Patients */}
          <Route
            element={
              <ProtectedRoute
                allowedRoles={PERMISSIONS.PATIENTS}
              />
            }
          >
          <Route
  element={
    <ProtectedRoute
      allowedRoles={PERMISSIONS.CONSULTATIONS}
    />
  }
>
  <Route
    path="/consultations"
    element={<Consultations />}
  />
</Route>
            <Route
              path="/patients"
              element={<Patients />}
            />

            <Route
              path="/patients/:id"
              element={<PatientProfile />}
            />
          </Route>

          {/* Doctors */}
          <Route
            element={
              <ProtectedRoute
                allowedRoles={PERMISSIONS.DOCTORS}
              />
            }
          >
            <Route
              path="/doctors"
              element={<Doctors />}
            />
          </Route>

          {/* Appointments */}
          <Route
            element={
              <ProtectedRoute
                allowedRoles={PERMISSIONS.APPOINTMENTS}
              />
            }
          >
          <Route
  element={
    <ProtectedRoute
      allowedRoles={PERMISSIONS.CONSULTATIONS}
    />
  }
>
<Route
  element={
    <ProtectedRoute allowedRoles={PERMISSIONS.BEDS} />
  }
>
  <Route path="/beds" element={<Beds />} />
</Route>

<Route
  element={
    <ProtectedRoute
      allowedRoles={PERMISSIONS.ADMISSIONS}
    />
  }
>
  <Route path="/admissions" element={<Admissions />} />
</Route>
  <Route
    path="/consultations"
    element={<Consultations />}
  />
</Route>
            <Route
              path="/appointments"
              element={<Appointments />}
            />
          </Route>

          {/* Remaining modules */}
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
                  <ModulePlaceholder title={module.title} />
                }
              />
            </Route>
          ))}
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
