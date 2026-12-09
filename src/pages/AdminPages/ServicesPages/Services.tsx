import { type ChangeEvent, type SubmitEvent, useEffect, useState } from "react";
import { Ban, CircleCheck, Pencil, Plus, RotateCcw, X } from "lucide-react";

import { api } from "../../../services/api";
import type { ServiceItem } from "../../../types/service";
import { formatCurrency } from "../../../utils/formatters";
import { Button } from "../../../components/Button";
import { Select, type SelectOption } from "../../../components/Select";

const SERVICE_CATEGORIES: SelectOption[] = [
  { value: "Hardware", label: "Hardware" },
  { value: "Software", label: "Software" },
  { value: "Redes", label: "Redes" },
  { value: "Suporte / Acesso", label: "Suporte / Acesso" },
  { value: "Periféricos", label: "Periféricos" },
  { value: "Segurança", label: "Segurança" },
  {
    value: "Infraestrutura / Servidores",
    label: "Infraestrutura / Servidores",
  },
  { value: "Manutenção / Instalação", label: "Manutenção / Instalação" },
];

function getCurrentUserRole(): string {
  try {
    const rawUser =
      localStorage.getItem("@helpdesk:user") ?? localStorage.getItem("user");
    if (rawUser) {
      const parsed = JSON.parse(rawUser) as { role?: string };
      if (parsed.role) return parsed.role.toUpperCase();
    }
  } catch {
    // Ignora falha de parse do storage
  }
  return (localStorage.getItem("role") ?? "ADMIN").toUpperCase();
}

function formatPriceInputFromNumber(value: number | string): string {
  const numeric = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(numeric)) return "0,00";
  return numeric.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function handleCurrencyInput(rawValue: string): string {
  const digits = rawValue.replace(/\D/g, "");
  const cents = Number(digits || "0");
  return (cents / 100).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function parseCurrencyInput(formattedValue: string): number {
  const digits = formattedValue.replace(/\D/g, "");
  return Number(digits || "0") / 100;
}

function ServiceStatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <span
      title={isActive ? "Ativo" : "Inativo"}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full font-bold text-xs leading-none w-6 h-6 md:w-auto md:h-auto md:px-2.5 md:py-1.5 ${
        isActive
          ? "bg-feedback-done/15 text-feedback-done"
          : "bg-feedback-danger/15 text-feedback-danger"
      }`}
    >
      {isActive ? (
        <CircleCheck size={14} strokeWidth={2.2} className="shrink-0" />
      ) : (
        <Ban size={14} strokeWidth={2.2} className="shrink-0" />
      )}
      <span className="hidden md:inline">{isActive ? "Ativo" : "Inativo"}</span>
    </span>
  );
}

export function Services() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // Estado do modal de criar / editar
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceItem | null>(
    null,
  );
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [priceInput, setPriceInput] = useState("0,00");
  const [isSaving, setIsSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);

  const isAdmin = getCurrentUserRole() === "ADMIN";

  useEffect(() => {
    async function loadServices() {
      setIsLoading(true);
      setPageError(null);

      try {
        const response = await api.get<ServiceItem[]>("/services", {
          params: { includeInactive: true },
        });
        setServices(response.data);
      } catch {
        try {
          const fallbackResponse = await api.get<ServiceItem[]>("/services");
          setServices(fallbackResponse.data);
        } catch (error) {
          console.error("Erro ao carregar serviços:", error);
          setServices([]);
          setPageError("Não foi possível carregar os serviços.");
        }
      } finally {
        setIsLoading(false);
      }
    }

    loadServices();
  }, []);

  function openCreateModal() {
    setEditingService(null);
    setTitle("");
    setCategory("");
    setPriceInput("0,00");
    setModalError(null);
    setIsModalOpen(true);
  }

  function openEditModal(service: ServiceItem) {
    setEditingService(service);
    setTitle(service.title);
    setCategory(service.category ?? "");
    setPriceInput(formatPriceInputFromNumber(service.price));
    setModalError(null);
    setIsModalOpen(true);
  }

  function closeModal() {
    if (isSaving) return;
    setIsModalOpen(false);
    setEditingService(null);
    setModalError(null);
  }

  function handlePriceChange(event: ChangeEvent<HTMLInputElement>) {
    setPriceInput(handleCurrencyInput(event.target.value));
  }

  // Garante que se um registro antigo tiver outra categoria no banco, ela também apareça no Select
  const categoryOptions: SelectOption[] =
    category && !SERVICE_CATEGORIES.some((opt) => opt.value === category)
      ? [{ value: category, label: category }, ...SERVICE_CATEGORIES]
      : SERVICE_CATEGORIES;

  async function handleSaveService(event: SubmitEvent) {
    event.preventDefault();
    setModalError(null);

    const parsedPrice = parseCurrencyInput(priceInput);

    if (!title.trim()) {
      setModalError("Informe o título do serviço.");
      return;
    }

    if (!category.trim()) {
      setModalError("Selecione a categoria do serviço.");
      return;
    }

    if (parsedPrice <= 0) {
      setModalError("Informe um valor maior que zero.");
      return;
    }

    setIsSaving(true);
    try {
      if (editingService) {
        const response = await api.put<ServiceItem>(
          `/services/${editingService.id}`,
          {
            title: title.trim(),
            category: category.trim(),
            price: parsedPrice,
          },
        );
        setServices((prev) =>
          prev.map((item) =>
            item.id === editingService.id
              ? {
                  ...item,
                  ...response.data,
                  title: title.trim(),
                  category: category.trim(),
                  price: parsedPrice,
                }
              : item,
          ),
        );
      } else {
        const response = await api.post<ServiceItem>("/services", {
          title: title.trim(),
          category: category.trim(),
          price: parsedPrice,
        });
        setServices((prev) => [...prev, response.data]);
      }

      closeModal();
    } catch (error) {
      console.error("Erro ao salvar serviço:", error);
      setModalError(
        "Não foi possível salvar o serviço. Verifique os dados e tente novamente.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleStatus(service: ServiceItem) {
    setPageError(null);

    if (!service.isActive && !isAdmin) {
      setPageError("Apenas administradores podem reativar um serviço inativo.");
      return;
    }

    setTogglingId(service.id);
    try {
      if (service.isActive) {
        await api.delete(`/services/${service.id}`);
        setServices((prev) =>
          prev.map((item) =>
            item.id === service.id ? { ...item, isActive: false } : item,
          ),
        );
      } else {
        const response = await api.put<ServiceItem>(`/services/${service.id}`, {
          isActive: true,
        });
        setServices((prev) =>
          prev.map((item) =>
            item.id === service.id
              ? { ...item, ...response.data, isActive: true }
              : item,
          ),
        );
      }
    } catch (error) {
      console.error("Erro ao alterar status do serviço:", error);
      setPageError("Não foi possível alterar o status do serviço agora.");
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-bold text-blue-dark leading-[140%]">
          Serviços
        </h1>

        <Button
          type="button"
          variant="primary"
          onClick={openCreateModal}
          aria-label="Novo serviço"
          className="w-9 h-9 md:w-auto md:h-10 px-0 md:px-4 rounded-lg justify-center"
        >
          <Plus size={18} />
          <span className="hidden md:inline">Novo</span>
        </Button>
      </div>

      {pageError && (
        <div
          role="alert"
          className="px-4 py-3 rounded-lg border border-feedback-danger/30 bg-feedback-danger/10 text-xs font-medium text-feedback-danger"
        >
          {pageError}
        </div>
      )}

      {/* Tabela de Serviços */}
      <div className="w-full bg-white border border-gray-500 rounded-[10px] overflow-hidden">
        <div className="w-full overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-500 text-xs font-bold text-gray-400">
                <th className="py-3.5 pl-4 pr-2 md:pl-6 md:pr-3">Título</th>
                <th className="hidden sm:table-cell py-3.5 px-2 md:px-3 whitespace-nowrap">
                  Categoria
                </th>
                <th className="py-3.5 px-2 md:px-3 whitespace-nowrap">Valor</th>
                <th className="py-3.5 px-2 md:px-3 whitespace-nowrap">
                  Status
                </th>
                <th className="py-3.5 pl-2 pr-4 md:pl-3 md:pr-6 text-right whitespace-nowrap">
                  <span className="sr-only">Ações</span>
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-500 text-sm text-gray-200">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-10 text-center text-gray-400 text-sm"
                  >
                    Carregando serviços...
                  </td>
                </tr>
              ) : services.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-10 text-center text-gray-400 text-sm"
                  >
                    Nenhum serviço cadastrado. Clique em Novo para cadastrar.
                  </td>
                </tr>
              ) : (
                services.map((service) => {
                  const canToggle = service.isActive || isAdmin;
                  const isBusy = togglingId === service.id;

                  return (
                    <tr
                      key={service.id}
                      className="hover:bg-gray-600/70 transition-colors"
                    >
                      <td className="py-3.5 pl-4 pr-2 md:pl-6 md:pr-3 font-bold text-sm text-gray-200 max-w-32 sm:max-w-xs truncate">
                        {service.title}
                      </td>

                      <td className="hidden sm:table-cell py-3.5 px-2 md:px-3 text-sm text-gray-300 whitespace-nowrap">
                        {service.category || "—"}
                      </td>

                      <td className="py-3.5 px-2 md:px-3 text-sm text-gray-200 whitespace-nowrap">
                        {formatCurrency(service.price)}
                      </td>

                      <td className="py-3.5 px-2 md:px-3 whitespace-nowrap">
                        <ServiceStatusBadge isActive={service.isActive} />
                      </td>

                      <td className="py-3.5 pl-2 pr-4 md:pl-3 md:pr-6 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isBusy || !canToggle}
                            onClick={() => handleToggleStatus(service)}
                            title={
                              service.isActive
                                ? "Desativar serviço"
                                : isAdmin
                                  ? "Reativar serviço"
                                  : "Somente admin pode reativar"
                            }
                            aria-label={
                              service.isActive
                                ? `Desativar serviço ${service.title}`
                                : `Reativar serviço ${service.title}`
                            }
                            className={`inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition-colors ${
                              service.isActive
                                ? "w-7 h-7 md:w-auto md:h-8 md:px-2.5 bg-gray-600 text-gray-300 hover:bg-gray-500"
                                : canToggle
                                  ? "w-7 h-7 md:w-auto md:h-8 md:px-2.5 bg-gray-600 text-gray-200 hover:bg-gray-500"
                                  : "w-7 h-7 md:w-auto md:h-8 md:px-2.5 bg-gray-600/50 text-gray-400 opacity-50 cursor-not-allowed"
                            } ${isBusy || !canToggle ? "cursor-not-allowed" : "cursor-pointer"}`}
                          >
                            {service.isActive ? (
                              <>
                                <Ban size={13} className="shrink-0" />
                                <span className="hidden md:inline">
                                  Desativar
                                </span>
                              </>
                            ) : (
                              <>
                                <RotateCcw size={13} className="shrink-0" />
                                <span className="hidden md:inline">
                                  Reativar
                                </span>
                              </>
                            )}
                          </button>

                          <Button
                            type="button"
                            variant="iconSmall"
                            aria-label={`Editar serviço ${service.title}`}
                            onClick={() => openEditModal(service)}
                          >
                            <Pencil size={14} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Cadastro / Edição de Serviço */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-modal-title"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-md bg-white rounded-[10px] border border-gray-500 shadow-xl overflow-visible"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-500">
              <h2
                id="service-modal-title"
                className="text-base font-bold text-gray-200"
              >
                {editingService ? "Serviço" : "Cadastro de serviço"}
              </h2>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Fechar modal"
                className="text-gray-300 hover:text-gray-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSaveService}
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

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="service-title"
                  className="text-xxs font-bold tracking-wider text-gray-400 uppercase"
                >
                  Título
                </label>
                <input
                  id="service-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Nome do serviço"
                  className="w-full pb-2 border-b border-gray-500 text-sm text-gray-200 placeholder:text-gray-400 focus:outline-none focus:border-blue-dark bg-transparent"
                />
              </div>

              <Select
                label="Categoria"
                value={category}
                onChange={setCategory}
                options={categoryOptions}
                placeholder="Selecione uma categoria"
              />

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="service-price"
                  className="text-xxs font-bold tracking-wider text-gray-400 uppercase"
                >
                  Valor
                </label>
                <div className="flex items-center gap-1.5 pb-2 border-b border-gray-500 focus-within:border-blue-dark">
                  <span className="text-xs font-bold text-gray-400 select-none">
                    R$
                  </span>
                  <input
                    id="service-price"
                    type="text"
                    inputMode="numeric"
                    value={priceInput}
                    onChange={handlePriceChange}
                    className="w-full text-sm text-gray-200 placeholder:text-gray-400 focus:outline-none bg-transparent"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-gray-500">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isSaving}
                  className="w-full h-10 justify-center"
                >
                  {isSaving ? "Salvando..." : "Salvar"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
