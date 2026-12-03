import { Routes, Route, Navigate } from "react-router";

import { AdminLayout } from "../components/AdminLayout";
import { NotFound } from "../pages/NotFound";

export function AdminRoutes() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        {/* Redireciona a raiz "/" para "/chamados" */}
        <Route path="/" element={<Navigate to="/chamados" replace />} />

        <Route
          path="/chamados"
          element={
            <h1 className="text-2xl font-semibold text-[#2E3B9E]">Chamados</h1>
          }
        />
        <Route
          path="/tecnicos"
          element={
            <h1 className="text-2xl font-semibold text-[#2E3B9E]">Técnicos</h1>
          }
        />
        <Route
          path="/clientes"
          element={
            <h1 className="text-2xl font-semibold text-[#2E3B9E]">Clientes</h1>
          }
        />
        <Route
          path="/servicos"
          element={
            <h1 className="text-2xl font-semibold text-[#2E3B9E]">Serviços</h1>
          }
        />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
