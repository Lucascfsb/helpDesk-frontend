import { Route, Routes } from "react-router";

import { CustomerLayout } from "../components/CustomerLayout";
import { CustomerTickets } from "../pages/CustomerPages/CustomerTickets";
import { CustomerNewTicket } from "../pages/CustomerPages/CustomerNewTicket";
import { CustomerTicketDetails } from "../pages/CustomerPages/CustomerTicketDetails";

export function CustomerRoutes() {
  return (
    <Routes>
      <Route path="/" element={<CustomerLayout />}>
        <Route index element={<CustomerTickets />} />
        <Route path="/novo-chamado" element={<CustomerNewTicket />} />
        <Route path="/chamados/:id" element={<CustomerTicketDetails />} />
        <Route path="*" element={<CustomerTickets />} />
      </Route>
    </Routes>
  );
}
