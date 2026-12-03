import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { ArrowLeft, Clock, CircleCheck } from "lucide-react";

import { api } from "../../../services/api";
import type { Ticket, TicketStatus } from "../../../types/ticket";
import {
  calculateTicketTotal,
  formatCurrency,
  formatDateTime,
  formatTicketCode,
  getInitials,
} from "../../../utils/formatters";
import { Button } from "../../../components/Button";
import { TicketStatusBadge } from "../../../components/TicketStatusBadge";

export function TicketDetails() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const initialTicket =
    (location.state as { ticket?: Ticket } | null)?.ticket ?? null;

  const [ticket, setTicket] = useState<Ticket | null>(initialTicket);
  const [isLoading, setIsLoading] = useState(!initialTicket);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  useEffect(() => {
    if (!id) return;

    async function fetchTicket() {
      try {
        const response = await api.get<Ticket>(`/tickets/${id}`);
        setTicket(response.data);
      } catch (error) {
        console.warn("Mantendo dados recebidos pela navegação:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchTicket();
  }, [id]);

  async function handleStatusChange(newStatus: TicketStatus) {
    if (!ticket || ticket.status === newStatus) return;

    setIsUpdatingStatus(true);
    try {
      await api.patch(`/tickets/${ticket.id}/status`, { status: newStatus });
      setTicket((prev) => (prev ? { ...prev, status: newStatus } : prev));
    } catch (error) {
      console.error("Erro ao atualizar status:", error);
      // Atualiza localmente mesmo se o endpoint ainda estiver em ajuste
      setTicket((prev) => (prev ? { ...prev, status: newStatus } : prev));
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  if (isLoading) {
    return (
      <div className="py-12 text-center text-sm text-gray-400">
        Carregando detalhes do chamado...
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="flex flex-col items-start gap-4">
        <button
          type="button"
          onClick={() => navigate("/chamados")}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-300 hover:text-gray-100 cursor-pointer"
        >
          <ArrowLeft size={14} />
          <span>Voltar</span>
        </button>
        <p className="text-sm text-gray-300">Chamado não encontrado.</p>
      </div>
    );
  }

  const created = formatDateTime(ticket.createdAt);
  const updated = formatDateTime(ticket.updatedAt);
  const baseService = ticket.services[0];
  const additionalServices = ticket.services.slice(1);
  const totalAmount = calculateTicketTotal(ticket.services);

  return (
    <div className="w-full max-w-4xl flex flex-col gap-6">
      {/* Cabeçalho com Voltar + Título + Ações de Status */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => navigate("/chamados")}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-300 hover:text-gray-100 w-fit cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>Voltar</span>
          </button>

          <h1 className="text-xl font-bold text-blue-dark leading-[140%]">
            Chamado detalhado
          </h1>
        </div>

        <div className="grid grid-cols-2 md:flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            disabled={isUpdatingStatus || ticket.status === "IN_PROGRESS"}
            onClick={() => handleStatusChange("IN_PROGRESS")}
            className="px-4"
          >
            <Clock size={16} />
            <span>Em atendimento</span>
          </Button>

          <Button
            type="button"
            variant="secondary"
            disabled={isUpdatingStatus || ticket.status === "CLOSED"}
            onClick={() => handleStatusChange("CLOSED")}
            className="px-4"
          >
            <CircleCheck size={16} />
            <span>Encerrado</span>
          </Button>
        </div>
      </div>

      {/* Grid de Conteúdo (2 colunas no desktop, empilhado no mobile) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Card Esquerdo: Informações do Chamado */}
        <section className="lg:col-span-7 bg-white border border-gray-500 rounded-[10px] p-6 flex flex-col gap-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-bold text-gray-400">
                {formatTicketCode(ticket)}
              </span>
              <h2 className="text-base font-bold text-gray-200 leading-[140%]">
                {ticket.title}
              </h2>
            </div>

            <TicketStatusBadge status={ticket.status} />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs font-bold text-gray-400">Descrição</span>
            <p className="text-sm text-gray-200 leading-[140%]">
              {ticket.description || "Sem descrição informada."}
            </p>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs font-bold text-gray-400">Categoria</span>
            <p className="text-sm text-gray-200">
              {baseService?.service?.title ?? "Não informada"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-bold text-gray-400">Criado em</span>
              <span className="text-xs text-gray-200">
                {created.date} {created.time}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-xs font-bold text-gray-400">
                Atualizado em
              </span>
              <span className="text-xs text-gray-200">
                {updated.date} {updated.time}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold text-gray-400">Cliente</span>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-blue-dark text-white text-xxs font-bold flex items-center justify-center shrink-0">
                {getInitials(ticket.customer.name)}
              </span>
              <span className="text-sm text-gray-200">
                {ticket.customer.name}
              </span>
            </div>
          </div>
        </section>

        {/* Card Direito: Técnico Responsável e Valores */}
        <section className="lg:col-span-5 bg-white border border-gray-500 rounded-[10px] p-6 flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold text-gray-400">
              Técnico responsável
            </span>
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-blue-dark text-white text-xs font-bold flex items-center justify-center shrink-0">
                {getInitials(ticket.technician.name)}
              </span>
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-medium text-gray-200 truncate">
                  {ticket.technician.name}
                </span>
                <span className="text-xs text-gray-400 truncate">
                  {ticket.technician.email}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <span className="text-xs font-bold text-gray-400">Valores</span>

            {baseService && (
              <div className="flex items-center justify-between text-xs text-gray-200">
                <span>Preço base</span>
                <span>{formatCurrency(baseService.price)}</span>
              </div>
            )}

            {additionalServices.length > 0 && (
              <div className="flex flex-col gap-1.5 pt-1">
                <span className="text-xs font-bold text-gray-400">
                  Adicionais
                </span>
                {additionalServices.map((item, idx) => (
                  <div
                    key={item.id ?? `${item.service.id}-${idx}`}
                    className="flex items-center justify-between text-xs text-gray-200"
                  >
                    <span>{item.service.title}</span>
                    <span>{formatCurrency(item.price)}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-gray-500 text-sm font-bold text-gray-200">
              <span>Total</span>
              <span>{formatCurrency(totalAmount)}</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
