import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Eye, Plus } from "lucide-react";

import { api } from "../../services/api";
import { useAuth } from "../../hooks/useAuth";
import { getInitials } from "../../utils/formatters";
import { Button } from "../../components/Button";

type TicketStatus = "OPEN" | "IN_PROGRESS" | "CLOSED";

interface TicketServiceItem {
  id: string;
  price: number | string;
  service?: {
    id: string;
    name: string;
    price: number | string;
  };
}

interface TicketItem {
  id: string;
  title: string;
  description?: string | null;
  status: TicketStatus;
  scheduledAt?: string;
  createdAt: string;
  technician?: {
    id: string;
    name: string;
    email?: string;
    avatarUrl?: string | null;
  } | null;
  services?: TicketServiceItem[];
}

const STATUS_META: Record<
  TicketStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  OPEN: {
    label: "Aberto",
    badgeClass: "bg-feedback-danger/15 text-feedback-danger",
    dotClass: "bg-feedback-danger",
  },
  IN_PROGRESS: {
    label: "Em atendimento",
    badgeClass: "bg-feedback-info/15 text-feedback-info",
    dotClass: "bg-feedback-info",
  },
  CLOSED: {
    label: "Encerrado",
    badgeClass: "bg-feedback-success/15 text-feedback-success",
    dotClass: "bg-feedback-success",
  },
};

function formatCurrency(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatDateTime(dateStr?: string): string {
  if (!dateStr) return "—";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getTicketTotal(ticket: TicketItem): number {
  if (!ticket.services || ticket.services.length === 0) return 0;
  return ticket.services.reduce((acc, item) => {
    const raw = item.price ?? item.service?.price ?? 0;
    const numeric = typeof raw === "string" ? Number(raw) : Number(raw);
    return acc + (Number.isNaN(numeric) ? 0 : numeric);
  }, 0);
}

function getMainServiceName(ticket: TicketItem): string {
  if (!ticket.services || ticket.services.length === 0) return "Serviço geral";
  const firstName = ticket.services[0]?.service?.name;
  if (!firstName) return "Serviço";
  if (ticket.services.length > 1) {
    return `${firstName} (+${ticket.services.length - 1})`;
  }
  return firstName;
}

function StatusTag({ status }: { status: TicketStatus }) {
  const meta = STATUS_META[status] ?? STATUS_META.OPEN;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${meta.badgeClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} />
      {meta.label}
    </span>
  );
}

function TechnicianMiniBadge({
  name,
  avatarUrl,
}: {
  name?: string;
  avatarUrl?: string | null;
}) {
  const label = name || "Aguardando técnico";
  const initials = getInitials(label, "AT");

  if (avatarUrl) {
    return (
      <div className="flex items-center gap-2 min-w-0">
        <img
          src={avatarUrl}
          alt={label}
          className="w-6 h-6 rounded-full object-cover shrink-0"
        />
        <span className="text-sm text-gray-200 truncate">{label}</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 min-w-0">
      <span className="w-6 h-6 rounded-full bg-blue-dark text-white text-xxs font-semibold flex items-center justify-center shrink-0">
        {initials}
      </span>
      <span className="text-sm text-gray-200 truncate">{label}</span>
    </div>
  );
}

export function CustomerTickets() {
  const { session } = useAuth();
  const hasAuth = Boolean(
    session?.token || api.defaults.headers.common.Authorization,
  );

  const [tickets, setTickets] = useState<TicketItem[]>([]);
  const [isLoading, setIsLoading] = useState(hasAuth);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!hasAuth) {
      return;
    }

    let isMounted = true;

    async function loadTickets() {
      setIsLoading(true);
      setLoadError(null);

      try {
        const response = await api.get<
          TicketItem[] | { tickets: TicketItem[] }
        >("/tickets");
        const list = Array.isArray(response.data)
          ? response.data
          : (response.data?.tickets ?? []);

        if (isMounted) {
          setTickets(list);
        }
      } catch (error) {
        console.error("Erro ao carregar chamados do cliente:", error);
        if (isMounted) {
          setTickets([]);
          setLoadError("Não foi possível carregar seus chamados.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadTickets();

    return () => {
      isMounted = false;
    };
  }, [hasAuth]);

  return (
    <div className="flex flex-col gap-6">
      {/* Cabeçalho da página */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-blue-dark tracking-tight">
            Meus chamados
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Acompanhe o andamento das suas solicitações de suporte.
          </p>
        </div>

        <Link to="/novo-chamado" className="w-full sm:w-auto">
          <Button
            type="button"
            className="w-full sm:w-auto justify-center gap-2"
          >
            <Plus size={16} />
            <span>Criar chamado</span>
          </Button>
        </Link>
      </div>

      {/* Estados de carregamento, erro e vazio */}
      {isLoading && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 text-sm text-gray-400">
          Carregando seus chamados...
        </div>
      )}

      {!isLoading && loadError && (
        <div className="bg-white rounded-xl border border-feedback-danger/30 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-sm text-feedback-danger font-medium">
            {loadError}
          </p>
          <Button
            type="button"
            variant="secondary"
            onClick={() => window.location.reload()}
          >
            Tentar novamente
          </Button>
        </div>
      )}

      {!isLoading && !loadError && tickets.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-8 flex flex-col items-start gap-4">
          <div>
            <h2 className="text-base font-semibold text-gray-100">
              Você ainda não possui chamados
            </h2>
            <p className="text-sm text-gray-400 mt-1">
              Abra um chamado e um técnico disponível será atribuído
              automaticamente.
            </p>
          </div>

          <Link to="/novo-chamado">
            <Button type="button" className="gap-2">
              <Plus size={16} />
              <span>Criar primeiro chamado</span>
            </Button>
          </Link>
        </div>
      )}

      {/* Lista Mobile-First (< md): Cards */}
      {!isLoading && !loadError && tickets.length > 0 && (
        <>
          <div className="flex flex-col gap-3 md:hidden">
            {tickets.map((ticket) => {
              const total = getTicketTotal(ticket);
              const shortId = ticket.id.slice(0, 6).toUpperCase();

              return (
                <article
                  key={ticket.id}
                  className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col gap-3 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-gray-400">
                      #{shortId}
                    </span>
                    <StatusTag status={ticket.status} />
                  </div>

                  <div>
                    <h2 className="text-base font-semibold text-gray-100 leading-snug">
                      {ticket.title}
                    </h2>
                    <p className="text-xs text-gray-400 mt-1">
                      {getMainServiceName(ticket)} •{" "}
                      {formatDateTime(ticket.scheduledAt || ticket.createdAt)}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-gray-200/70 flex items-center justify-between gap-2">
                    <TechnicianMiniBadge
                      name={ticket.technician?.name}
                      avatarUrl={ticket.technician?.avatarUrl}
                    />

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-bold text-gray-100">
                        {formatCurrency(total)}
                      </span>
                      <Link
                        to={`/chamados/${ticket.id}`}
                        aria-label={`Ver detalhes do chamado ${ticket.title}`}
                        className="p-2 rounded-lg border border-gray-200 text-gray-300 hover:text-blue-dark hover:border-blue-dark/40 transition-colors"
                      >
                        <Eye size={16} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Lista Desktop (md+): Tabela */}
          <div className="hidden md:block bg-white rounded-xl border border-gray-200 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 text-xs font-semibold text-gray-400">
                    <th className="py-3.5 px-4">Atualizado em</th>
                    <th className="py-3.5 px-4">ID</th>
                    <th className="py-3.5 px-4">Título</th>
                    <th className="py-3.5 px-4">Serviço</th>
                    <th className="py-3.5 px-4">Valor total</th>
                    <th className="py-3.5 px-4">Técnico</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200/70 text-sm">
                  {tickets.map((ticket) => {
                    const total = getTicketTotal(ticket);
                    const shortId = ticket.id.slice(0, 6).toUpperCase();

                    return (
                      <tr
                        key={ticket.id}
                        className="hover:bg-gray-600/60 transition-colors"
                      >
                        <td className="py-3.5 px-4 text-gray-300 whitespace-nowrap">
                          {formatDateTime(
                            ticket.scheduledAt || ticket.createdAt,
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-gray-300 whitespace-nowrap">
                          {shortId}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-gray-100 max-w-xs truncate">
                          {ticket.title}
                        </td>
                        <td className="py-3.5 px-4 text-gray-300 whitespace-nowrap">
                          {getMainServiceName(ticket)}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-gray-100 whitespace-nowrap">
                          {formatCurrency(total)}
                        </td>
                        <td className="py-3.5 px-4 max-w-47.5">
                          <TechnicianMiniBadge
                            name={ticket.technician?.name}
                            avatarUrl={ticket.technician?.avatarUrl}
                          />
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <StatusTag status={ticket.status} />
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <Link
                            to={`/chamados/${ticket.id}`}
                            aria-label={`Ver detalhes do chamado ${ticket.title}`}
                            className="inline-flex items-center justify-center p-2 rounded-lg border border-gray-200 text-gray-300 hover:text-blue-dark hover:border-blue-dark/40 transition-colors"
                          >
                            <Eye size={16} />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
