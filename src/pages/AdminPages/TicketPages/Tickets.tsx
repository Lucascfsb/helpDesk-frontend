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

const MOCK_TICKETS: Ticket[] = [
  {
    id: "00003",
    code: 3,
    title: "Rede lenta",
    description: "Conexão oscilando e com alta latência nas estações do setor.",
    status: "OPEN",
    createdAt: "2025-04-13T18:00:00.000Z",
    updatedAt: "2025-04-13T20:56:00.000Z",
    customer: { id: "c1", name: "André Costa", email: "andre@test.com" },
    technician: {
      id: "t1",
      name: "Carlos Silva",
      email: "carlos.silva@test.com",
    },
    services: [
      {
        price: 180,
        service: { id: "s1", title: "Instalação de Rede", price: 180 },
      },
    ],
  },
  {
    id: "00004",
    code: 4,
    title: "Backup não está funcionando",
    description:
      "O sistema de backup automático parou de funcionar. Última execução bem-sucedida foi há uma semana.",
    status: "OPEN",
    createdAt: "2025-04-12T09:12:00.000Z",
    updatedAt: "2025-04-12T15:20:00.000Z",
    customer: { id: "c1", name: "André Costa", email: "andre@test.com" },
    technician: {
      id: "t1",
      name: "Carlos Silva",
      email: "carlos.silva@test.com",
    },
    services: [
      {
        price: 200,
        service: { id: "s2", title: "Recuperação de Dados", price: 200 },
      },
      {
        price: 120,
        service: { id: "s5", title: "Assinatura de backup", price: 120 },
      },
      {
        price: 75,
        service: { id: "s6", title: "Formatação do PC", price: 75 },
      },
    ],
  },
  {
    id: "00001",
    code: 1,
    title: "Computador não liga",
    description: "Equipamento não dá sinal de energia ao pressionar o botão.",
    status: "IN_PROGRESS",
    createdAt: "2025-04-12T08:30:00.000Z",
    updatedAt: "2025-04-12T09:01:00.000Z",
    customer: { id: "c2", name: "Aline Souza", email: "aline@test.com" },
    technician: {
      id: "t1",
      name: "Carlos Silva",
      email: "carlos.silva@test.com",
    },
    services: [
      {
        price: 150,
        service: { id: "s3", title: "Manutenção de Hardware", price: 150 },
      },
    ],
  },
  {
    id: "00002",
    code: 2,
    title: "Instalação de software de gestão",
    description: "Instalação e configuração inicial do ERP.",
    status: "CLOSED",
    createdAt: "2025-04-10T09:00:00.000Z",
    updatedAt: "2025-04-10T10:15:00.000Z",
    customer: { id: "c3", name: "Julia Maria", email: "julia@test.com" },
    technician: { id: "t2", name: "Ana Oliveira", email: "ana@test.com" },
    services: [
      {
        price: 200,
        service: { id: "s4", title: "Suporte de Software", price: 200 },
      },
    ],
  },
  {
    id: "00005",
    code: 5,
    title: "Meu fone não conecta no computador",
    description: "Driver de áudio Bluetooth não reconhece o headset.",
    status: "CLOSED",
    createdAt: "2025-04-11T14:00:00.000Z",
    updatedAt: "2025-04-11T15:16:00.000Z",
    customer: { id: "c4", name: "Suzane Moura", email: "suzane@test.com" },
    technician: { id: "t2", name: "Ana Oliveira", email: "ana@test.com" },
    services: [
      {
        price: 80,
        service: { id: "s4", title: "Suporte de Software", price: 80 },
      },
    ],
  },
];

export function Tickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchTickets() {
      try {
        const response = await api.get<Ticket[]>("/tickets");
        setTickets(response.data);
      } catch (error) {
        console.warn(
          "Usando lista de exemplo enquanto API não responde:",
          error,
        );
        setTickets(MOCK_TICKETS);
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
