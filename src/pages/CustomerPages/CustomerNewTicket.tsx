import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";

import { api } from "../../services/api";
import { useAuth } from "../../hooks/useAuth";
import { Button } from "../../components/Button";

interface ServiceOption {
  id: string;
  title?: string;
  name?: string;
  category?: string | null;
  price: number | string;
}

function parsePrice(value: number | string | undefined): number {
  if (value === undefined || value === null) return 0;
  const parsed = typeof value === "string" ? Number(value) : Number(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function getServiceLabel(service: ServiceOption): string {
  return service.title?.trim() || service.name?.trim() || "Serviço";
}

function formatCurrency(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function CustomerNewTicket() {
  const navigate = useNavigate();
  const { session } = useAuth();
  const hasAuth = Boolean(
    session?.token || api.defaults.headers.common.Authorization,
  );

  const [services, setServices] = useState<ServiceOption[]>([]);
  const [isLoadingServices, setIsLoadingServices] = useState(hasAuth);
  const [servicesError, setServicesError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedServiceId, setSelectedServiceId] = useState("");

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!hasAuth) {
      return;
    }

    let isMounted = true;

    async function loadServices() {
      setIsLoadingServices(true);
      setServicesError(null);

      try {
        const response = await api.get<
          ServiceOption[] | { services: ServiceOption[] }
        >("/services");
        const list = Array.isArray(response.data)
          ? response.data
          : (response.data?.services ?? []);

        if (isMounted) {
          setServices(list);
          if (list.length > 0) {
            setSelectedServiceId((prev) => prev || list[0].id);
          }
        }
      } catch (error) {
        console.error("Erro ao carregar categorias de serviço:", error);
        if (isMounted) {
          setServices([]);
          setServicesError(
            "Não foi possível carregar as categorias de serviço.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoadingServices(false);
        }
      }
    }

    loadServices();

    return () => {
      isMounted = false;
    };
  }, [hasAuth]);

  const selectedService = useMemo(
    () => services.find((item) => item.id === selectedServiceId) ?? null,
    [services, selectedServiceId],
  );

  const initialCost = useMemo(
    () => (selectedService ? parsePrice(selectedService.price) : 0),
    [selectedService],
  );

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError(null);

    if (!title.trim()) {
      setSubmitError("Informe um título para o chamado.");
      return;
    }

    if (!selectedServiceId) {
      setSubmitError("Selecione uma categoria de serviço.");
      return;
    }

    setIsSubmitting(true);

    try {
      await api.post("/tickets", {
        title: title.trim(),
        description: description.trim() || undefined,
        scheduledAt: new Date().toISOString(),
        serviceIds: [selectedServiceId],
      });

      navigate("/", { replace: true });
    } catch (error: unknown) {
      console.error("Erro ao criar chamado:", error);
      const message =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message || "Não foi possível criar o chamado.";
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-blue-dark tracking-tight">
          Novo chamado
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* Coluna Esquerda: Informações */}
        <section className="lg:col-span-7 bg-white rounded-xl border border-gray-200 p-6 flex flex-col gap-5 shadow-2xs">
          <div>
            <h2 className="text-base font-bold text-gray-100">Informações</h2>
            <p className="text-xs text-gray-400 mt-1">
              Descreva o problema e escolha a categoria de atendimento.
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="ticket-title"
              className="text-xs font-semibold text-gray-300"
            >
              Título
            </label>
            <input
              id="ticket-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Digite um título para o chamado"
              className="w-full pb-2.5 pt-1 bg-transparent border-b border-gray-200 text-sm text-gray-100 placeholder:text-gray-400 focus:outline-none focus:border-blue-dark transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="ticket-description"
              className="text-xs font-semibold text-gray-300"
            >
              Descrição
            </label>
            <textarea
              id="ticket-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva o que está acontecendo"
              className="w-full pb-2.5 pt-1 bg-transparent border-b border-gray-200 text-sm text-gray-100 placeholder:text-gray-400 focus:outline-none focus:border-blue-dark transition-colors resize-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="ticket-service"
              className="text-xs font-semibold text-gray-300"
            >
              Categoria de serviço
            </label>
            <select
              id="ticket-service"
              disabled={isLoadingServices || services.length === 0}
              value={selectedServiceId}
              onChange={(e) => setSelectedServiceId(e.target.value)}
              className="w-full pb-2.5 pt-1 bg-white border-b border-gray-200 text-sm text-gray-900 focus:outline-none focus:border-blue-dark transition-colors disabled:opacity-60 cursor-pointer"
            >
              {isLoadingServices && (
                <option value="" className="bg-white text-gray-900">
                  Carregando categorias...
                </option>
              )}
              {!isLoadingServices && services.length === 0 && (
                <option value="" className="bg-white text-gray-900">
                  Nenhuma categoria disponível
                </option>
              )}
              {services.map((service) => (
                <option
                  key={service.id}
                  value={service.id}
                  className="bg-white text-gray-900"
                >
                  {getServiceLabel(service)}
                </option>
              ))}
            </select>

            {servicesError && (
              <p className="text-xs text-feedback-danger mt-1">
                {servicesError}
              </p>
            )}
          </div>
        </section>

        {/* Coluna Direita: Resumo */}
        <aside className="lg:col-span-5 bg-white rounded-xl border border-gray-200 p-6 flex flex-col gap-5 shadow-2xs">
          <div>
            <h2 className="text-base font-bold text-gray-100">Resumo</h2>
            <p className="text-xs text-gray-400 mt-1">Valores e detalhes</p>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs text-gray-400">Categoria de serviço</span>
            <span className="text-sm font-semibold text-gray-100">
              {selectedService
                ? getServiceLabel(selectedService)
                : "Selecione uma categoria"}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs text-gray-400">Custo inicial</span>
            <span className="text-xl font-bold text-gray-100">
              {formatCurrency(initialCost)}
            </span>
          </div>

          <p className="text-xs text-gray-400 leading-relaxed pt-1 border-t border-gray-200/70">
            O chamado será automaticamente atribuído a um técnico disponível.
          </p>

          {submitError && (
            <p className="text-xs text-feedback-danger font-medium">
              {submitError}
            </p>
          )}

          <Button
            type="submit"
            disabled={isSubmitting || isLoadingServices || !selectedServiceId}
            className="w-full justify-center"
          >
            {isSubmitting ? "Criando chamado..." : "Criar chamado"}
          </Button>
        </aside>
      </form>
    </div>
  );
}
