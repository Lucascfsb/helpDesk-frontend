import { type SubmitEvent, useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import {
  ArrowLeft,
  CircleCheck,
  Clock,
  HelpCircle,
  Plus,
  Trash2,
  X,
} from "lucide-react";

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

function DetailStatusBadge({ status }: { status: TicketStatus }) {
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
        const [ticketsResponse, servicesResponse] = await Promise.all([
          api.get<TechnicianTicket[]>("/tickets"),
          api.get<ServiceItem[]>("/services"),
        ]);

        const found = ticketsResponse.data.find((item) => item.id === id);
        if (found) {
          setTicket(found);
        } else if (!initialTicket) {
          setPageError("Chamado não encontrado.");
        }

        setAvailableServices(
          servicesResponse.data.filter((srv) => srv.isActive !== false),
        );
      } catch (error) {
        console.error("Erro ao carregar detalhes do chamado:", error);
        if (!initialTicket) {
          setPageError("Não foi possível carregar os detalhes do chamado.");
        }
      } finally {
        setIsLoading(false);
      }
    }

    loadTicketAndServices();
  }, [id, initialTicket]);

  async function handleStatusUpdate(nextStatus: TicketStatus) {
    if (!ticket) return;

    setIsUpdatingStatus(true);
    setPageError(null);
    try {
      const response = await api.patch<TechnicianTicket>(
        `/tickets/${ticket.id}/status`,
        { status: nextStatus },
      );

      setTicket((prev) =>
        prev ? { ...prev, ...response.data, status: nextStatus } : prev,
      );
    } catch (error) {
      console.error("Erro ao alterar status:", error);
      setPageError("Não foi possível atualizar o status do chamado.");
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

  async function handleAddAdditionalService(event: SubmitEvent) {
    event.preventDefault();
    if (!ticket) return;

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
        "Não foi possível adicionar o serviço agora. Tente novamente.",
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

  const serviceOptions: SelectOption[] = availableServices.map((srv) => ({
    value: srv.id,
    label: srv.title,
  }));

  const selectedServiceObj = availableServices.find(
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

      {/* Grid Principal: Esquerda (Detalhes + Adicionais) | Direita (Técnico + Valores) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Coluna Esquerda */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* Card 1: Detalhes do Chamado */}
          <section className="bg-white border border-gray-500 rounded-[10px] p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-gray-400">
                {formatShortTicketId(ticket.id)}
              </span>

              <DetailStatusBadge status={ticket.status} />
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
                    <span className="font-bold text-gray-200 truncate">
                      {item.title}
                    </span>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-gray-300">
                        {formatCurrency(item.price)}
                      </span>

                      {ticket.status !== "CLOSED" && (
                        <button
                          type="button"
                          title="Remover adicional"
                          onClick={() =>
                            setPageError(
                              "A remoção de serviço adicional requer endpoint DELETE no backend.",
                            )
                          }
                          className="w-7 h-7 rounded-lg bg-gray-600 hover:bg-feedback-danger/10 text-feedback-danger flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Coluna Direita: Técnico responsável + Resumo financeiro */}
        <aside className="lg:col-span-5 bg-white border border-gray-500 rounded-[10px] p-6 flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <span className="text-xs font-bold text-gray-400">
              Técnico responsável
            </span>

            <div className="flex items-center gap-3">
              {technicianAvatar ? (
                <img
                  src={technicianAvatar}
                  alt={technicianName}
                  className="w-9 h-9 rounded-full object-cover shrink-0"
                />
              ) : (
                <span className="w-9 h-9 rounded-full bg-blue-dark text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {getInitials(technicianName)}
                </span>
              )}

              <div className="min-w-0 flex flex-col">
                <span className="text-sm font-bold text-gray-200 truncate">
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

          <div className="flex flex-col gap-3 pt-2">
            <span className="text-xs font-bold text-gray-400">Valores</span>

            <div className="flex items-center justify-between text-xs text-gray-200">
              <span>Preço base</span>
              <span>{formatCurrency(basePrice)}</span>
            </div>

            <div className="flex items-center justify-between text-xs text-gray-200">
              <span>Adicionais</span>
              <span>{formatCurrency(additionalsTotal)}</span>
            </div>

            <div className="pt-3 border-t border-gray-500 flex items-center justify-between text-sm font-bold text-gray-200">
              <span>Total</span>
              <span>{formatCurrency(grandTotal)}</span>
            </div>
          </div>
        </aside>
      </div>

      {/* Modal: Serviço Adicional */}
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
                label="Descrição"
                value={selectedServiceId}
                onChange={setSelectedServiceId}
                options={serviceOptions}
                placeholder="Selecione o serviço"
              />

              <div className="flex flex-col gap-1.5">
                <span className="text-xxs font-bold tracking-wider text-gray-400 uppercase">
                  Valor
                </span>
                <div className="pb-2 border-b border-gray-500 text-sm text-gray-200">
                  {selectedServiceObj
                    ? formatCurrency(selectedServiceObj.price)
                    : "R$ 0,00"}
                </div>
              </div>

              <div className="pt-2 border-t border-gray-500">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isAddingService}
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
