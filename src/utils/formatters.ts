// src/utils/formatters.ts
export function getInitials(name?: string, fallback = "UA"): string {
  if (!name?.trim()) return fallback;
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function formatCurrency(value: number | string): string {
  const numeric = typeof value === "string" ? Number(value) : value;
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number.isFinite(numeric) ? numeric : 0);
}

export function formatDateTime(isoDate?: string | null): {
  date: string;
  time: string;
} {
  if (!isoDate) {
    return { date: "--/--/--", time: "--:--" };
  }

  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return { date: "--/--/--", time: "--:--" };
  }

  const date = parsed.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });

  const time = parsed.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return { date, time };
}

export function formatTicketCode(
  ticket: { id: string; code?: number | string },
  index?: number,
): string {
  if (ticket.code !== undefined && ticket.code !== null) {
    return String(ticket.code).padStart(5, "0");
  }
  if (/^\d+$/.test(ticket.id)) {
    return ticket.id.padStart(5, "0");
  }
  const cleanId = ticket.id.replace(/-/g, "").toUpperCase();
  if (cleanId.length >= 5) {
    return cleanId.slice(0, 5);
  }
  if (typeof index === "number") {
    return String(index + 1).padStart(5, "0");
  }
  return cleanId || "00000";
}

export function calculateTicketTotal(
  services: { price: number | string }[],
): number {
  return services.reduce((acc, item) => acc + Number(item.price || 0), 0);
}
