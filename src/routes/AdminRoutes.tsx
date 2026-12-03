import { Routes, Route, Navigate } from "react-router";

import { AdminLayout } from "../components/AdminLayout";
import { Tickets } from "../pages/AdminPages/TicketPages/Tickets";
import { TicketDetails } from "../pages/AdminPages/TicketPages/TicketDetails";
import { NotFound } from "../pages/NotFound";
import { Technicians } from "../pages/AdminPages/TechniciansPages/Technicians";
import { TechnicianProfile } from "../pages/AdminPages/TechniciansPages/TechnicianProfile";

export function AdminRoutes() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route path="/" element={<Navigate to="/chamados" replace />} />
        <Route path="/chamados" element={<Tickets />} />
        <Route path="/chamados/:id" element={<TicketDetails />} />
        <Route path="/tecnicos" element={<Technicians />} />
        <Route path="/tecnicos/novo" element={<TechnicianProfile />} />
        <Route path="/tecnicos/:id" element={<TechnicianProfile />} />
        <Route
          path="/clientes"
          element={
            <h1 className="text-xl font-bold text-blue-dark">Clientes</h1>
          }
        />
        <Route
          path="/servicos"
          element={
            <h1 className="text-xl font-bold text-blue-dark">Serviços</h1>
          }
        />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
