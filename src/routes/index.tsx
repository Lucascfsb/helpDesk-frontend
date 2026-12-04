import { BrowserRouter } from "react-router";

import { useAuth } from "../hooks/useAuth";

import { AuthRoutes } from "./AuthRoutes";
import { AdminRoutes } from "./AdminRoutes";

import { Loading } from "../components/Loading";

export function AppRoutes() {
  const { session, isLoading } = useAuth();

  function renderRoutes() {
    // if (!session) {
    //   return <AuthRoutes />;
    // }

    // if (session.user.role === "ADMIN") {
    //   return <AdminRoutes />;
    // }

    return <AdminRoutes />;
  }

  if (isLoading) {
    return <Loading />;
  }

  return <BrowserRouter>{renderRoutes()}</BrowserRouter>;
}
