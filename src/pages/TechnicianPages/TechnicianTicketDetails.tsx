import { type FormEvent, useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { ArrowLeft, CircleCheck, Clock, Plus, X } from "lucide-react";

import { api } from "../../services/api";
import type { ServiceItem } from "../../types/service";
import { formatCurrency, getInitials } from "../../utils/formatters";
import {
  formatShortTicketId,
  formatTicketDateTime,
  normalizeTicketServices,
  type TechnicianTicket,
  type TicketStatus,
} from "../../utils/ticketHelpers";
import { Button } from "../../components/Button";
import { Select, type SelectOption } from "../../components/Select";
import { TicketStatusBadge } from "../../components/TicketStatusBadge";

function extractApiError(error: unknown, fallback: string): string {
  const message = (error as { response?: { data?: { message?: string } } })
    ?.response?.data?.message;
  return message || fallback;
}

export function TechnicianTicketDetails() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const initialTicket =
    (location.state as { ticket?: TechnicianTicket } | null)?.ticket ?? null;

  const [ticket, setTicket] = useState<TechnicianTicket | null>(initialTicket);
  const [isLoading, setIsLoading] = useState(!initialTicket);
  const [pageError, setPageError] = useState<string | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Modal de Serviço Adicional
  const [isAddServiceOpen, setIsAddServiceOpen] = useState(false);
  const [availableServices, setAvailableServices] = useState<ServiceItem[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [isAddingService, setIsAddingService] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    async function loadTicketAndServices() {
      setPageError(null);
      try {
        const [ticketResponse, servicesResponse] = await Promise.all([
          api.get<TechnicianTicket>(`/tickets/${id}`),
          api.get<ServiceItem[]>("/services"),
        ]);

        setTicket(ticketResponse.data);
        setAvailableServices(
          servicesResponse.data.filter((srv) => srv.isActive !== false),
        );
      } catch (error) {
        console.error("Erro ao carregar detalhes do chamado:", error);
        if (!initialTicket) {
          setPageError(
            extractApiError(
              error,
              "Não foi possível carregar os detalhes do chamado.",
            ),
          );
        }
      } finally {
        setIsLoading(false);
      }
    }

    loadTicketAndServices();
  }, [id, initialTicket]);

  async function handleStatusUpdate(nextStatus: TicketStatus) {
    if (!ticket || ticket.status === "CLOSED") return;

    setIsUpdatingStatus(true);
    setPageError(null);
    try {
      const response = await api.patch<TechnicianTicket>(
        `/tickets/${ticket.id}/status`,
        { status: nextStatus },
      );

      setTicket((prev) =>
        prev
          ? {
              ...prev,
              ...response.data,
              status: nextStatus,
              customer: response.data.customer ?? prev.customer,
              technician: response.data.technician ?? prev.technician,
              services: response.data.services ?? prev.services,
            }
          : prev,
      );
    } catch (error) {
      console.error("Erro ao alterar status:", error);
      setPageError(
        extractApiError(
          error,
          "Não foi possível atualizar o status do chamado.",
        ),
      );
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  function openAddServiceModal() {
    setSelectedServiceId("");
    setModalError(null);
    setIsAddServiceOpen(true);
  }

  function closeAddServiceModal() {
    if (isAddingService) return;
    setIsAddServiceOpen(false);
    setSelectedServiceId("");
    setModalError(null);
  }

  async function handleAddAdditionalService(event: FormEvent) {
    event.preventDefault();
    if (!ticket || ticket.status === "CLOSED") return;

    setModalError(null);

    if (!selectedServiceId) {
      setModalError("Selecione um serviço adicional.");
      return;
    }

    setIsAddingService(true);
    try {
      const response = await api.post<TechnicianTicket>(
        `/tickets/${ticket.id}/services`,
        { serviceId: selectedServiceId },
      );

      setTicket((prev) =>
        prev
          ? {
              ...prev,
              ...response.data,
              customer: response.data.customer ?? prev.customer,
              technician: response.data.technician ?? prev.technician,
            }
          : response.data,
      );

      closeAddServiceModal();
    } catch (error) {
      console.error("Erro ao adicionar serviço ao chamado:", error);
      setModalError(
        extractApiError(
          error,
          "Não foi possível adicionar o serviço agora. Tente novamente.",
        ),
      );
    } finally {
      setIsAddingService(false);
    }
  }

  if (isLoading) {
    return (
      <p className="py-12 text-center text-sm text-gray-400">
        Carregando chamado...
      </p>
    );
  }

  if (!ticket) {
    return (
      <div className="flex flex-col gap-4">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-300 hover:text-gray-100 w-fit cursor-pointer"
        >
          <ArrowLeft size={14} />
          <span>Voltar</span>
        </button>
        <p className="text-sm text-feedback-danger">
          {pageError ?? "Chamado não encontrado."}
        </p>
      </div>
    );
  }

  const normalizedServices = normalizeTicketServices(ticket);
  const baseService = normalizedServices[0];
  const additionalServices = normalizedServices.slice(1);

  const basePrice = baseService?.price ?? 0;
  const additionalsTotal = additionalServices.reduce(
    (acc, item) => acc + item.price,
    0,
  );
  const grandTotal = basePrice + additionalsTotal;

  const mainTitle = ticket.title || baseService?.title || "Atendimento técnico";
  const mainCategory = baseService?.category ?? "Geral";

  const customerName = ticket.customer?.name ?? "Cliente";
  const customerAvatar = ticket.customer?.avatarUrl;

  const technicianName = ticket.technician?.name ?? "Técnico";
  const technicianEmail = ticket.technician?.email ?? "";
  const technicianAvatar = ticket.technician?.avatarUrl;

  const linkedServiceIds = new Set(
    (ticket.services ?? []).map(
      (entry) => entry.serviceId ?? entry.service?.id,
    ),
  );

  const selectableServices = availableServices.filter(
    (srv) => !linkedServiceIds.has(srv.id),
  );

  const serviceOptions: SelectOption[] = selectableServices.map((srv) => ({
    value: srv.id,
    label: `${srv.title} — ${formatCurrency(srv.price)}`,
  }));

  const selectedServiceObj = selectableServices.find(
    (srv) => srv.id === selectedServiceId,
  );

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-6">
      {/* Cabeçalho: Voltar + Título + Ações de Status */}
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-300 hover:text-gray-100 w-fit cursor-pointer"
        >
          <ArrowLeft size={14} />
          <span>Voltar</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h1 className="text-xl font-bold text-blue-dark leading-[140%]">
            Chamado detalhado
          </h1>

          {ticket.status !== "CLOSED" && (
            <div className="grid grid-cols-2 sm:flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                disabled={isUpdatingStatus}
                onClick={() => handleStatusUpdate("CLOSED")}
                className="h-10 px-4 justify-center"
              >
                <CircleCheck size={15} />
                <span>Encerrar</span>
              </Button>

              {ticket.status === "OPEN" && (
                <Button
                  type="button"
                  variant="primary"
                  disabled={isUpdatingStatus}
                  onClick={() => handleStatusUpdate("IN_PROGRESS")}
                  className="h-10 px-4 justify-center"
                >
                  <Clock size={15} />
                  <span>Iniciar atendimento</span>
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      {pageError && (
        <div
          role="alert"
          className="px-4 py-3 rounded-lg border border-feedback-danger/30 bg-feedback-danger/10 text-xs font-medium text-feedback-danger"
        >
          {pageError}
        </div>
      )}

      {/* Grid Principal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 flex flex-col gap-4">
          <section className="bg-white border border-gray-500 rounded-[10px] p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-gray-400">
                {formatShortTicketId(ticket.id)}
              </span>

              <TicketStatusBadge status={ticket.status} />
            </div>

            <div className="flex flex-col gap-1.5">
              <h2 className="text-base font-bold text-gray-200 leading-[140%]">
                {mainTitle}
              </h2>

              {ticket.description && (
                <p className="text-sm text-gray-300 leading-[150%]">
                  {ticket.description}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-xxs font-bold tracking-wider text-gray-400 uppercase">
                Categoria
              </span>
              <span className="text-sm text-gray-200">{mainCategory}</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-xxs font-bold tracking-wider text-gray-400 uppercase">
                  Criado em
                </span>
                <span className="text-xs text-gray-200">
                  {formatTicketDateTime(ticket.createdAt ?? ticket.scheduledAt)}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-xxs font-bold tracking-wider text-gray-400 uppercase">
                  Atualizado em
                </span>
                <span className="text-xs text-gray-200">
                  {formatTicketDateTime(
                    ticket.updatedAt ?? ticket.createdAt ?? ticket.scheduledAt,
                  )}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xxs font-bold tracking-wider text-gray-400 uppercase">
                Cliente
              </span>
              <div className="flex items-center gap-2.5">
                {customerAvatar ? (
                  <img
                    src={customerAvatar}
                    alt={customerName}
                    className="w-7 h-7 rounded-full object-cover shrink-0"
                  />
                ) : (
                  <span className="w-7 h-7 rounded-full bg-blue-dark text-white text-xxs font-bold flex items-center justify-center shrink-0">
                    {getInitials(customerName)}
                  </span>
                )}
                <span className="text-sm font-medium text-gray-200">
                  {customerName}
                </span>
              </div>
            </div>
          </section>

          {/* Card 2: Serviços Adicionais */}
          <section className="bg-white border border-gray-500 rounded-[10px] p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-gray-400">
                Serviços adicionais
              </h2>

              {ticket.status !== "CLOSED" && (
                <button
                  type="button"
                  onClick={openAddServiceModal}
                  aria-label="Adicionar serviço adicional"
                  className="w-8 h-8 rounded-lg bg-gray-200 hover:bg-gray-100 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Plus size={16} />
                </button>
              )}
            </div>

            {additionalServices.length === 0 ? (
              <p className="text-xs text-gray-400">
                Nenhum serviço adicional registrado neste chamado.
              </p>
            ) : (
              <ul className="divide-y divide-gray-500">
                {additionalServices.map((item) => (
                  <li
                    key={item.key}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="font-medium text-gray-200">
                      {item.title}
                    </span>
                    <span className="font-bold text-gray-200 whitespace-nowrap">
                      {formatCurrency(item.price)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Coluna Direita: Técnico e Valores */}
        <section className="lg:col-span-5 bg-white border border-gray-500 rounded-[10px] p-6 flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold text-gray-400">
              Técnico responsável
            </span>
            <div className="flex items-center gap-2.5">
              {technicianAvatar ? (
                <img
                  src={technicianAvatar}
                  alt={technicianName}
                  className="w-8 h-8 rounded-full object-cover shrink-0"
                />
              ) : (
                <span className="w-8 h-8 rounded-full bg-blue-dark text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {getInitials(technicianName)}
                </span>
              )}
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-medium text-gray-200 truncate">
                  {technicianName}
                </span>
                {technicianEmail && (
                  <span className="text-xs text-gray-400 truncate">
                    {technicianEmail}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <span className="text-xs font-bold text-gray-400">Valores</span>

            {baseService && (
              <div className="flex items-center justify-between text-xs text-gray-200">
                <span>Preço base</span>
                <span>{formatCurrency(basePrice)}</span>
              </div>
            )}

            {additionalServices.length > 0 && (
              <div className="flex flex-col gap-1.5 pt-1">
                <span className="text-xs font-bold text-gray-400">
                  Adicionais
                </span>
                {additionalServices.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between text-xs text-gray-200"
                  >
                    <span>{item.title}</span>
                    <span>{formatCurrency(item.price)}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-gray-500 text-sm font-bold text-gray-200">
              <span>Total</span>
              <span>{formatCurrency(grandTotal)}</span>
            </div>
          </div>
        </section>
      </div>

      {/* Modal Adicionar Serviço Adicional */}
      {isAddServiceOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-service-modal-title"
          onClick={closeAddServiceModal}
        >
          <div
            className="w-full max-w-md bg-white rounded-[10px] border border-gray-500 shadow-xl overflow-visible"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-500">
              <h2
                id="add-service-modal-title"
                className="text-base font-bold text-gray-200"
              >
                Serviço adicional
              </h2>

              <button
                type="button"
                onClick={closeAddServiceModal}
                aria-label="Fechar modal"
                className="text-gray-300 hover:text-gray-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleAddAdditionalService}
              className="p-6 flex flex-col gap-5"
            >
              {modalError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-feedback-danger bg-feedback-danger/10 border border-feedback-danger/30 rounded-lg px-3 py-2"
                >
                  {modalError}
                </p>
              )}

              <Select
                label="Serviço"
                value={selectedServiceId}
                onChange={setSelectedServiceId}
                options={serviceOptions}
                placeholder={
                  serviceOptions.length === 0
                    ? "Nenhum serviço disponível para adicionar"
                    : "Selecione um serviço"
                }
              />

              {selectedServiceObj && (
                <div className="flex items-center justify-between text-xs text-gray-300 pt-1 border-t border-gray-500">
                  <span>Valor do adicional</span>
                  <span className="font-bold text-gray-200">
                    {formatCurrency(selectedServiceObj.price)}
                  </span>
                </div>
              )}

              <div className="pt-2 border-t border-gray-500">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isAddingService || !selectedServiceId}
                  className="w-full h-10 justify-center"
                >
                  {isAddingService ? "Salvando..." : "Salvar"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
