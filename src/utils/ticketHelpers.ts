export type TicketStatus = "OPEN" | "IN_PROGRESS" | "CLOSED";

export interface TicketServiceEntry {
  id?: string;
  price?: number | string;
  serviceId?: string;
  title?: string;
  category?: string;
  service?: {
    id: string;
    title: string;
    category?: string;
    price: number | string;
  };
}

export interface TechnicianTicket {
  id: string;
  title?: string;
  description?: string | null;
  status: TicketStatus;
  scheduledAt: string;
  createdAt?: string;
  updatedAt?: string;
  customer?: {
    id: string;
    name: string;
    email?: string;
    avatarUrl?: string | null;
  };
  technician?: {
    id: string;
    name: string;
    email?: string;
    avatarUrl?: string | null;
  };
  services?: TicketServiceEntry[];
}

export function formatShortTicketId(id: string): string {
  return id.slice(0, 5).toUpperCase();
}

export function formatTicketDateTime(isoDate?: string): string {
  if (!isoDate) return "—";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "—";

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = String(date.getFullYear()).slice(-2);
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${day}/${month}/${year} ${hours}:${minutes}`;
}

export function normalizeTicketServices(ticket: TechnicianTicket) {
  const entries = ticket.services ?? [];
  return entries.map((entry, index) => {
    const rawPrice = entry.price ?? entry.service?.price ?? 0;
    const numericPrice =
      typeof rawPrice === "string" ? Number(rawPrice) : rawPrice;

    return {
      key:
        entry.id ?? `${entry.serviceId ?? entry.service?.id ?? index}-${index}`,
      serviceId: entry.serviceId ?? entry.service?.id ?? "",
      title: entry.title ?? entry.service?.title ?? "Serviço",
      category: entry.category ?? entry.service?.category ?? "Geral",
      price: Number.isFinite(numericPrice) ? numericPrice : 0,
    };
  });
}

export function getTicketTotalAmount(ticket: TechnicianTicket): number {
  const items = normalizeTicketServices(ticket);
  return items.reduce((acc, item) => acc + item.price, 0);
}
