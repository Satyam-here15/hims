
import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import useAuth from "../hooks/useAuth.js";

import LoadingScreen from "../components/LoadingScreen.jsx";

function PublicRoute() {
  const {
    loading,
    isAuthenticated,
  } = useAuth();

  const location = useLocation();

  if (loading) {
    return (
      <LoadingScreen
        message="Checking your session..."
      />
    );
  }

  if (isAuthenticated) {
    const from = location.state?.from;

    const destination =
      from?.pathname &&
      from.pathname !== "/login" &&
      from.pathname.startsWith("/") &&
      !from.pathname.startsWith("//")
        ? {
            pathname: from.pathname,
            search: from.search || "",
            hash: from.hash || "",
          }
        : "/dashboard";

    return (
      <Navigate
        to={destination}
        replace
      />
    );
  }

  return <Outlet />;
}

export default PublicRoute;
