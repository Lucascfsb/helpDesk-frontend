import { Route, Routes } from "react-router";

import { TechnicianLayout } from "../components/TechnicianLayout";
import { TechnicianTickets } from "../pages/TechnicianPages/TechnicianTickets";
import { TechnicianTicketDetails } from "../pages/TechnicianPages/TechnicianTicketDetails";
import { NotFound } from "../pages/NotFound";

export function TechnicianRoutes() {
  return (
    <Routes>
      <Route path="/" element={<TechnicianLayout />}>
        <Route index element={<TechnicianTickets />} />
        <Route path="chamados/:id" element={<TechnicianTicketDetails />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
