import { BrowserRouter } from "react-router";

import { useAuth } from "../hooks/useAuth";

import { AuthRoutes } from "./AuthRoutes";
import { AdminRoutes } from "./AdminRoutes";
import { TechnicianRoutes } from "./TechnicianRoutes";
import { CustomerRoutes } from "./CustomerRoutes";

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
      case "CUSTOMER":
        return <CustomerRoutes />;
      default:
        return <AuthRoutes />;
    }
  }

  if (isLoading) {
    return <Loading />;
  }

  return <BrowserRouter>{renderRoutes()}</BrowserRouter>;
}
