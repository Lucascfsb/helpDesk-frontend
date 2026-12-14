import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Pencil } from "lucide-react";

import { api } from "../../../services/api";
import type { Ticket } from "../../../types/ticket";
import {
  calculateTicketTotal,
  formatCurrency,
  formatDateTime,
  formatTicketCode,
  getInitials,
} from "../../../utils/formatters";
import { Button } from "../../../components/Button";
import { TicketStatusBadge } from "../../../components/TicketStatusBadge";

export function Tickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    if (!api.defaults.headers.common.Authorization) {
      return;
    }

    async function fetchTickets() {
      setIsLoading(true);
      setLoadError(null);

      try {
        const response = await api.get<Ticket[]>("/tickets");
        setTickets(response.data);
      } catch (error) {
        console.error("Erro ao carregar chamados:", error);
        setTickets([]);
        setLoadError("Não foi possível carregar os chamados.");
      } finally {
        setIsLoading(false);
      }
    }

    fetchTickets();
  }, []);

  function handleOpenDetails(ticket: Ticket) {
    navigate(`/chamados/${ticket.id}`, { state: { ticket } });
  }

  return (
    <div className="w-full flex flex-col gap-6">
      <h1 className="text-xl font-bold text-blue-dark leading-[140%]">
        Chamados
      </h1>

      {loadError && (
        <div
          role="alert"
          className="px-4 py-3 rounded-lg border border-feedback-danger/30 bg-feedback-danger/10 text-xs font-medium text-feedback-danger"
        >
          {loadError}
        </div>
      )}

      <div className="w-full bg-white border border-gray-500 rounded-[10px] overflow-hidden">
        <div className="w-full overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-500 text-xs font-bold text-gray-400">
                <th className="py-3.5 pl-4 pr-2 md:pl-6 md:pr-3 whitespace-nowrap">
                  <span className="md:hidden">Atualiz...</span>
                  <span className="hidden md:inline">Atualizado em</span>
                </th>
                <th className="hidden md:table-cell py-3.5 px-3 whitespace-nowrap">
                  Id
                </th>
                <th className="py-3.5 px-2 md:px-3">Título e Serviço</th>
                <th className="hidden md:table-cell py-3.5 px-3 whitespace-nowrap">
                  Valor total
                </th>
                <th className="hidden lg:table-cell py-3.5 px-3 whitespace-nowrap">
                  Cliente
                </th>
                <th className="hidden lg:table-cell py-3.5 px-3 whitespace-nowrap">
                  Técnico
                </th>
                <th className="py-3.5 px-2 md:px-3 whitespace-nowrap">
                  Status
                </th>
                <th className="py-3.5 pl-2 pr-4 md:pl-3 md:pr-6 w-12" />
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-500 text-sm text-gray-200">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-10 text-center text-gray-400 text-sm"
                  >
                    Carregando chamados...
                  </td>
                </tr>
              ) : tickets.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-10 text-center text-gray-400 text-sm"
                  >
                    Nenhum chamado encontrado.
                  </td>
                </tr>
              ) : (
                tickets.map((ticket, index) => {
                  const { date, time } = formatDateTime(ticket.updatedAt);
                  const primaryService =
                    ticket.services[0]?.service?.title ?? "Serviço geral";
                  const total = calculateTicketTotal(ticket.services);

                  return (
                    <tr
                      key={ticket.id}
                      className="hover:bg-gray-600/70 transition-colors"
                    >
                      {/* Atualizado em */}
                      <td className="py-3.5 pl-4 pr-2 md:pl-6 md:pr-3 text-xs text-gray-200 whitespace-nowrap">
                        <span className="block md:inline">{date}</span>{" "}
                        <span className="block md:inline">{time}</span>
                      </td>

                      {/* Id */}
                      <td className="hidden md:table-cell py-3.5 px-3 text-xs font-bold text-gray-200 whitespace-nowrap">
                        {formatTicketCode(ticket, index)}
                      </td>

                      {/* Título e Serviço */}
                      <td className="py-3.5 px-2 md:px-3 max-w-44 md:max-w-xs">
                        <p className="font-bold text-sm text-gray-200 truncate">
                          {ticket.title}
                        </p>
                        <p className="text-xs text-gray-300 truncate">
                          {primaryService}
                        </p>
                      </td>

                      {/* Valor total */}
                      <td className="hidden md:table-cell py-3.5 px-3 text-sm text-gray-200 whitespace-nowrap">
                        {formatCurrency(total)}
                      </td>

                      {/* Cliente */}
                      <td className="hidden lg:table-cell py-3.5 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-blue-dark text-white text-xxs font-bold flex items-center justify-center shrink-0">
                            {getInitials(ticket.customer.name)}
                          </span>
                          <span className="text-sm text-gray-200">
                            {ticket.customer.name}
                          </span>
                        </div>
                      </td>

                      {/* Técnico */}
                      <td className="hidden lg:table-cell py-3.5 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-blue-dark text-white text-xxs font-bold flex items-center justify-center shrink-0">
                            {getInitials(ticket.technician.name)}
                          </span>
                          <span className="text-sm text-gray-200">
                            {ticket.technician.name}
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-2 md:px-3 whitespace-nowrap">
                        <TicketStatusBadge
                          status={ticket.status}
                          iconOnlyOnMobile
                        />
                      </td>

                      {/* Botão Lápis */}
                      <td className="py-3.5 pl-2 pr-4 md:pl-3 md:pr-6 text-right whitespace-nowrap">
                        <Button
                          type="button"
                          variant="iconSmall"
                          aria-label={`Detalhar chamado ${ticket.title}`}
                          onClick={() => handleOpenDetails(ticket)}
                        >
                          <Pencil size={14} />
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
