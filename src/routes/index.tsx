import { BrowserRouter } from "react-router";

import { useAuth } from "../hooks/useAuth";

import { AuthRoutes } from "./AuthRoutes";
import { AdminRoutes } from "./AdminRoutes";
import { TechnicianRoutes } from "./TechnicianRoutes";

import { Loading } from "../components/Loading";

export function AppRoutes() {
  const { session, isLoading } = useAuth();

  function renderRoutes() {
    if (!session) {
      return <AuthRoutes />;
    }

    switch (session.user.role) {
      case "ADMIN":
        return <AdminRoutes />;
      case "TECHNICIAN":
        return <TechnicianRoutes />;
      default:
        return <AdminRoutes />; // trocar por <CustomerRoutes /> na próxima etapa
    }
  }

  if (isLoading) {
    return <Loading />;
  }

  return <BrowserRouter>{renderRoutes()}</BrowserRouter>;
}
