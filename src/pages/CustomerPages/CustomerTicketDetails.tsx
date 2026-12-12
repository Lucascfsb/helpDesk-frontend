import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";

import { api } from "../../services/api";
import { useAuth } from "../../hooks/useAuth";
import { getInitials } from "../../utils/formatters";
import { Button } from "../../components/Button";

type TicketStatus = "OPEN" | "IN_PROGRESS" | "CLOSED";

interface TicketServiceEntry {
  id: string;
  price: number | string;
  service?: {
    id: string;
    name: string;
    price: number | string;
  };
}

interface TicketDetail {
  id: string;
  title: string;
  description?: string | null;
  status: TicketStatus;
  scheduledAt?: string;
  createdAt: string;
  updatedAt?: string;
  technician?: {
    id: string;
    name: string;
    email?: string;
    avatarUrl?: string | null;
  } | null;
  services?: TicketServiceEntry[];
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

function parseAmount(value: number | string | undefined): number {
  if (value === undefined || value === null) return 0;
  const parsed = typeof value === "string" ? Number(value) : Number(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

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

export function CustomerTicketDetails() {
  const { id } = useParams<{ id: string }>();
  const { session } = useAuth();
  const hasAuth = Boolean(
    session?.token || api.defaults.headers.common.Authorization,
  );

  const [ticket, setTicket] = useState<TicketDetail | null>(null);
  const [isLoading, setIsLoading] = useState(hasAuth && Boolean(id));
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!hasAuth || !id) {
      return;
    }

    let isMounted = true;

    async function loadTicketDetail() {
      setIsLoading(true);
      setLoadError(null);

      try {
        const response = await api.get<TicketDetail | { ticket: TicketDetail }>(
          `/tickets/${id}`,
        );
        const data =
          "ticket" in response.data && response.data.ticket
            ? response.data.ticket
            : (response.data as TicketDetail);

        if (isMounted) {
          setTicket(data);
        }
      } catch (error: unknown) {
        const status = (error as { response?: { status?: number } })?.response
          ?.status;

        if (status === 404) {
          try {
            const listResponse = await api.get<
              TicketDetail[] | { tickets: TicketDetail[] }
            >("/tickets");
            const list = Array.isArray(listResponse.data)
              ? listResponse.data
              : (listResponse.data?.tickets ?? []);
            const found = list.find((item) => item.id === id) ?? null;

            if (isMounted) {
              if (found) {
                setTicket(found);
              } else {
                setLoadError("Chamado não encontrado.");
              }
            }
          } catch (fallbackError) {
            console.error("Erro no fallback ao buscar chamado:", fallbackError);
            if (isMounted) {
              setLoadError("Não foi possível carregar os detalhes do chamado.");
            }
          }
        } else {
          console.error("Erro ao carregar detalhes do chamado:", error);
          if (isMounted) {
            setLoadError("Não foi possível carregar os detalhes do chamado.");
          }
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadTicketDetail();

    return () => {
      isMounted = false;
    };
  }, [hasAuth, id]);

  const financial = useMemo(() => {
    const entries = ticket?.services ?? [];
    const amounts = entries.map((entry) =>
      parseAmount(entry.price ?? entry.service?.price),
    );
    const initialCost = amounts[0] ?? 0;
    const additionalCost = amounts.slice(1).reduce((sum, val) => sum + val, 0);
    const totalCost = amounts.reduce((sum, val) => sum + val, 0);

    return {
      initialCost,
      additionalCost,
      totalCost,
      mainCategory: entries[0]?.service?.name ?? "Serviço",
      additionalServices: entries.slice(1),
    };
  }, [ticket]);

  const shortCode = ticket?.id ? ticket.id.slice(0, 6).toUpperCase() : "—";
  const techName = ticket?.technician?.name ?? "Aguardando técnico";
  const techEmail = ticket?.technician?.email ?? "";
  const techInitials = getInitials(techName, "AT");

  return (
    <div className="flex flex-col gap-6">
      {/* Cabeçalho */}
      <div className="flex flex-col gap-2">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-gray-100 transition-colors w-fit"
        >
          <ArrowLeft size={15} />
          <span>Voltar</span>
        </Link>

        <h1 className="text-2xl font-bold text-blue-dark tracking-tight">
          Chamado detalhado
        </h1>
      </div>

      {isLoading && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 text-sm text-gray-400">
          Carregando detalhes do chamado...
        </div>
      )}

      {!isLoading && loadError && (
        <div className="bg-white rounded-xl border border-feedback-danger/30 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-sm text-feedback-danger font-medium">
            {loadError}
          </p>
          <Link to="/">
            <Button type="button" variant="secondary">
              Voltar para meus chamados
            </Button>
          </Link>
        </div>
      )}

      {!isLoading && !loadError && ticket && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Coluna Esquerda: Informações do chamado */}
          <section className="lg:col-span-7 bg-white rounded-xl border border-gray-200 p-6 flex flex-col gap-5 shadow-2xs">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-gray-400">
                #{shortCode}
              </span>
              <StatusTag status={ticket.status} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-gray-100">
                {ticket.title}
              </h2>
              {ticket.description && (
                <p className="text-sm text-gray-300 mt-2 leading-relaxed">
                  {ticket.description}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-gray-200/70">
              <div className="flex flex-col gap-1">
                <span className="text-xs text-gray-400">Categoria</span>
                <span className="text-sm font-semibold text-gray-100">
                  {financial.mainCategory}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-xs text-gray-400">Criado em</span>
                <span className="text-sm font-semibold text-gray-100">
                  {formatDateTime(ticket.scheduledAt || ticket.createdAt)}
                </span>
              </div>
            </div>

            {financial.additionalServices.length > 0 && (
              <div className="pt-3 border-t border-gray-200/70 flex flex-col gap-2.5">
                <span className="text-xs font-semibold text-gray-400">
                  Serviços adicionais
                </span>
                <ul className="flex flex-col gap-2">
                  {financial.additionalServices.map((item) => {
                    const price = parseAmount(
                      item.price ?? item.service?.price,
                    );
                    return (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 text-sm py-1.5 border-b border-gray-200/50 last:border-none"
                      >
                        <span className="text-gray-200 font-medium">
                          {item.service?.name ?? "Serviço adicional"}
                        </span>
                        <span className="text-gray-100 font-semibold whitespace-nowrap">
                          {formatCurrency(price)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </section>

          {/* Coluna Direita: Técnico responsável e Resumo de valores */}
          <aside className="lg:col-span-5 bg-white rounded-xl border border-gray-200 p-6 flex flex-col gap-6 shadow-2xs">
            <div className="flex flex-col gap-3">
              <span className="text-xs font-semibold text-gray-400">
                Técnico responsável
              </span>

              <div className="flex items-center gap-3">
                {ticket.technician?.avatarUrl ? (
                  <img
                    src={ticket.technician.avatarUrl}
                    alt={techName}
                    className="w-10 h-10 rounded-full object-cover shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-blue-dark text-white text-xs font-semibold flex items-center justify-center shrink-0">
                    {techInitials}
                  </div>
                )}

                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-bold text-gray-100 truncate">
                    {techName}
                  </span>
                  {techEmail && (
                    <span className="text-xs text-gray-400 truncate">
                      {techEmail}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200/70 flex flex-col gap-3">
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span>Preço base</span>
                <span>{formatCurrency(financial.initialCost)}</span>
              </div>

              <div className="flex items-center justify-between text-xs text-gray-400">
                <span>Adicionais</span>
                <span>{formatCurrency(financial.additionalCost)}</span>
              </div>

              <div className="pt-3 border-t border-gray-200/70 flex items-center justify-between">
                <span className="text-sm font-bold text-gray-100">Total</span>
                <span className="text-base font-bold text-gray-100">
                  {formatCurrency(financial.totalCost)}
                </span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
