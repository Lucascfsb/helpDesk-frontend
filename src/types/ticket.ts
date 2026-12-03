export type TicketStatus = "OPEN" | "IN_PROGRESS" | "CLOSED";

export interface TicketServiceItem {
  id?: string;
  price: number | string;
  service: {
    id: string;
    name: string;
    price: number | string;
  };
}

export interface Ticket {
  id: string;
  code?: number | string;
  title: string;
  description?: string | null;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  scheduledAt?: string;
  customer: {
    id: string;
    name: string;
    email: string;
  };
  technician: {
    id: string;
    name: string;
    email: string;
  };
  services: TicketServiceItem[];
}
