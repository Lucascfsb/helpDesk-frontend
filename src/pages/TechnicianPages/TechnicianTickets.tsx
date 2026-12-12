import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { CircleCheck, Clock, HelpCircle, PenLine } from "lucide-react";

import { api } from "../../services/api";
import { formatCurrency, getInitials } from "../../utils/formatters";
import {
  formatShortTicketId,
  formatTicketDateTime,
  getTicketTotalAmount,
  normalizeTicketServices,
  type TechnicianTicket,
  type TicketStatus,
} from "../../utils/ticketHelpers";

function StatusSectionBadge({ status }: { status: TicketStatus }) {
  if (status === "IN_PROGRESS") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-feedback-progress/15 text-feedback-progress text-xs font-bold">
        <Clock size={13} strokeWidth={2.3} />
        <span>Em atendimento</span>
      </span>
    );
  }

  if (status === "OPEN") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-feedback-open/15 text-feedback-open text-xs font-bold">
        <HelpCircle size={13} strokeWidth={2.3} />
        <span>Aberto</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-feedback-done/15 text-feedback-done text-xs font-bold">
      <CircleCheck size={13} strokeWidth={2.3} />
      <span>Encerrado</span>
    </span>
  );
}

function StatusDot({ status }: { status: TicketStatus }) {
  if (status === "IN_PROGRESS") {
    return (
      <span
        title="Em atendimento"
        className="w-6 h-6 rounded-full bg-feedback-progress/15 text-feedback-progress flex items-center justify-center shrink-0"
      >
        <Clock size={13} strokeWidth={2.3} />
      </span>
    );
  }

  if (status === "OPEN") {
    return (
      <span
        title="Aberto"
        className="w-6 h-6 rounded-full bg-feedback-open/15 text-feedback-open flex items-center justify-center shrink-0"
      >
        <HelpCircle size={13} strokeWidth={2.3} />
      </span>
    );
  }

  return (
    <span
      title="Encerrado"
      className="w-6 h-6 rounded-full bg-feedback-done/15 text-feedback-done flex items-center justify-center shrink-0"
    >
      <CircleCheck size={13} strokeWidth={2.3} />
    </span>
  );
}

export function TechnicianTickets() {
  const navigate = useNavigate();

  const [tickets, setTickets] = useState<TechnicianTicket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    async function loadTickets() {
      setIsLoading(true);
      setLoadError(null);

      try {
        const response = await api.get<TechnicianTicket[]>("/tickets");
        setTickets(response.data);
      } catch (error) {
        console.error("Erro ao carregar chamados do técnico:", error);
        setTickets([]);
        setLoadError("Não foi possível carregar seus chamados.");
      } finally {
        setIsLoading(false);
      }
    }

    loadTickets();
  }, []);

  async function handleChangeStatus(
    ticket: TechnicianTicket,
    nextStatus: TicketStatus,
  ) {
    setUpdatingId(ticket.id);
    try {
      const response = await api.patch<TechnicianTicket>(
        `/tickets/${ticket.id}/status`,
        { status: nextStatus },
      );

      setTickets((prev) =>
        prev.map((item) =>
          item.id === ticket.id
            ? { ...item, ...response.data, status: nextStatus }
            : item,
        ),
      );
    } catch (error) {
      console.error("Erro ao atualizar status do chamado:", error);
      setLoadError("Não foi possível atualizar o status do chamado.");
    } finally {
      setUpdatingId(null);
    }
  }

  function openDetails(ticket: TechnicianTicket) {
    navigate(`/chamados/${ticket.id}`, { state: { ticket } });
  }

  const sections: { status: TicketStatus; items: TechnicianTicket[] }[] = [
    {
      status: "IN_PROGRESS",
      items: tickets.filter((t) => t.status === "IN_PROGRESS"),
    },
    {
      status: "OPEN",
      items: tickets.filter((t) => t.status === "OPEN"),
    },
    {
      status: "CLOSED",
      items: tickets.filter((t) => t.status === "CLOSED"),
    },
  ];

  return (
    <div className="w-full flex flex-col gap-6">
      <h1 className="text-xl font-bold text-blue-dark leading-[140%]">
        Meus chamados
      </h1>

      {loadError && (
        <div
          role="alert"
          className="px-4 py-3 rounded-lg border border-feedback-danger/30 bg-feedback-danger/10 text-xs font-medium text-feedback-danger"
        >
          {loadError}
        </div>
      )}

      {isLoading ? (
        <p className="py-12 text-center text-sm text-gray-400">
          Carregando chamados...
        </p>
      ) : tickets.length === 0 ? (
        <div className="bg-white border border-gray-500 rounded-[10px] p-10 text-center text-sm text-gray-400">
          Você ainda não possui chamados atribuídos.
        </div>
      ) : (
        <div className="flex flex-col gap-7">
          {sections.map(({ status, items }) => {
            if (items.length === 0) return null;

            return (
              <section key={status} className="flex flex-col gap-3">
                <div>
                  <StatusSectionBadge status={status} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {items.map((ticket) => {
                    const normalizedServices = normalizeTicketServices(ticket);
                    const primaryTitle =
                      ticket.title ||
                      normalizedServices[0]?.title ||
                      "Atendimento técnico";
                    const totalAmount = getTicketTotalAmount(ticket);
                    const customerName = ticket.customer?.name ?? "Cliente";
                    const customerAvatar = ticket.customer?.avatarUrl;
                    const isBusy = updatingId === ticket.id;

                    return (
                      <article
                        key={ticket.id}
                        className="bg-white border border-gray-500 rounded-[10px] p-5 flex flex-col justify-between gap-4 hover:border-gray-400 transition-colors"
                      >
                        {/* Linha 1: ID + Ações rápidas */}
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-gray-400">
                            {formatShortTicketId(ticket.id)}
                          </span>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openDetails(ticket)}
                              aria-label={`Ver detalhes do chamado ${formatShortTicketId(ticket.id)}`}
                              className="w-7 h-7 rounded-lg bg-gray-600 hover:bg-gray-500 text-gray-200 flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <PenLine size={13} />
                            </button>

                            {ticket.status === "IN_PROGRESS" && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleChangeStatus(ticket, "CLOSED")
                                }
                                className="h-7 px-2.5 rounded-lg bg-gray-200 hover:bg-gray-100 text-white text-xs font-bold inline-flex items-center gap-1 transition-colors disabled:opacity-50 cursor-pointer"
                              >
                                <CircleCheck size={13} />
                                <span>Encerrar</span>
                              </button>
                            )}

                            {ticket.status === "OPEN" && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleChangeStatus(ticket, "IN_PROGRESS")
                                }
                                className="h-7 px-2.5 rounded-lg bg-gray-200 hover:bg-gray-100 text-white text-xs font-bold inline-flex items-center gap-1 transition-colors disabled:opacity-50 cursor-pointer"
                              >
                                <Clock size={13} />
                                <span>Iniciar</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Linha 2: Título + Data/Hora + Valor */}
                        <div
                          onClick={() => openDetails(ticket)}
                          className="flex flex-col gap-1 cursor-pointer"
                        >
                          <h2 className="text-base font-bold text-gray-200 leading-snug line-clamp-1">
                            {primaryTitle}
                          </h2>

                          <div className="flex items-center justify-between gap-2 text-xs text-gray-300 mt-1">
                            <span>
                              {formatTicketDateTime(ticket.scheduledAt)}
                            </span>
                            <span className="font-bold text-gray-200">
                              {formatCurrency(totalAmount)}
                            </span>
                          </div>
                        </div>

                        {/* Linha 3: Cliente + Ícone de Status */}
                        <div className="pt-3 border-t border-gray-500 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            {customerAvatar ? (
                              <img
                                src={customerAvatar}
                                alt={customerName}
                                className="w-6 h-6 rounded-full object-cover shrink-0"
                              />
                            ) : (
                              <span className="w-6 h-6 rounded-full bg-blue-dark text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                                {getInitials(customerName)}
                              </span>
                            )}
                            <span className="text-xs font-bold text-gray-200 truncate">
                              {customerName}
                            </span>
                          </div>

                          <StatusDot status={ticket.status} />
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
