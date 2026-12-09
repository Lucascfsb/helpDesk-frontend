import { type SubmitEvent, useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { ArrowLeft, X } from "lucide-react";

import { api } from "../../../services/api";
import type { Technician } from "../../../types/technician";
import { getInitials } from "../../../utils/formatters";
import {
  AFTERNOON_HOURS,
  MORNING_HOURS,
  NIGHT_HOURS,
  sortHours,
} from "../../../utils/availability";
import { Button } from "../../../components/Button";

interface HourGroupProps {
  title: string;
  hours: readonly string[];
  selectedHours: string[];
  onToggle: (hour: string) => void;
}

function HourPeriodGroup({
  title,
  hours,
  selectedHours,
  onToggle,
}: HourGroupProps) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xxs font-bold tracking-wider text-gray-400 uppercase">
        {title}
      </span>

      <div className="flex flex-wrap gap-2">
        {hours.map((hour) => {
          const isSelected = selectedHours.includes(hour);

          return (
            <button
              key={hour}
              type="button"
              onClick={() => onToggle(hour)}
              aria-pressed={isSelected}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                isSelected
                  ? "bg-blue-dark text-white"
                  : "bg-white border border-gray-500 text-gray-300 hover:bg-gray-600"
              }`}
            >
              <span>{hour}</span>
              {isSelected && (
                <X size={12} strokeWidth={2.5} aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function TechnicianProfile() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const isEditing = Boolean(id);
  const stateTechnician =
    (location.state as { technician?: Technician } | null)?.technician ?? null;

  const [name, setName] = useState(stateTechnician?.name ?? "");
  const [email, setEmail] = useState(stateTechnician?.email ?? "");
  const [password, setPassword] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null | undefined>(
    stateTechnician?.avatarUrl,
  );
  const [selectedHours, setSelectedHours] = useState<string[]>(
    stateTechnician?.availableHours
      ? sortHours(stateTechnician.availableHours)
      : [],
  );
  const [isSaving, setIsSaving] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  useEffect(() => {
    if (!id || stateTechnician) return;

    async function loadTechnician() {
      try {
        const response = await api.get<Technician[]>("/technicians");
        const found = response.data.find((item) => item.id === id);
        if (found) {
          setName(found.name);
          setEmail(found.email);
          setAvatarUrl(found.avatarUrl);
          setSelectedHours(sortHours(found.availableHours ?? []));
        } else {
          setFeedbackError("Técnico não encontrado.");
        }
      } catch (error) {
        console.error("Erro ao carregar dados do técnico:", error);
        setFeedbackError("Não foi possível carregar os dados do técnico.");
      }
    }

    loadTechnician();
  }, [id, stateTechnician]);

  function handleToggleHour(hour: string) {
    setSelectedHours((prev) => {
      const next = prev.includes(hour)
        ? prev.filter((item) => item !== hour)
        : [...prev, hour];
      return sortHours(next);
    });
  }

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    setFeedbackError(null);

    if (!name.trim() || !email.trim()) {
      setFeedbackError("Preencha nome e e-mail do técnico.");
      return;
    }

    if (!isEditing && password.length < 6) {
      setFeedbackError("Defina uma senha com no mínimo 6 caracteres.");
      return;
    }

    setIsSaving(true);
    try {
      if (isEditing && id) {
        await api.patch(`/technicians/${id}`, {
          name: name.trim(),
          email: email.trim(),
        });
        await api.patch(`/technicians/${id}/availability`, {
          availableHours: selectedHours,
        });
      } else {
        await api.post("/technicians", {
          name: name.trim(),
          email: email.trim(),
          password,
          availableHours: selectedHours,
        });
      }

      navigate("/tecnicos");
    } catch (error) {
      console.error("Erro ao salvar técnico:", error);
      setFeedbackError(
        "Não foi possível salvar na API agora. Verifique os dados e tente novamente.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-5xl mx-auto flex flex-col gap-6"
    >
      {/* Topo: Voltar + Título + Cancelar / Salvar */}
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => navigate("/tecnicos")}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-300 hover:text-gray-100 w-fit cursor-pointer"
        >
          <ArrowLeft size={14} />
          <span>Voltar</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h1 className="text-xl font-bold text-blue-dark leading-[140%]">
            Perfil de técnico
          </h1>

          <div className="grid grid-cols-2 sm:flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate("/tecnicos")}
              className="h-10 px-4 justify-center"
            >
              Cancelar
            </Button>

            <Button
              type="submit"
              variant="primary"
              disabled={isSaving}
              className="h-10 px-4 justify-center"
            >
              {isSaving ? "Salvando..." : "Salvar"}
            </Button>
          </div>
        </div>
      </div>

      {feedbackError && (
        <div
          role="alert"
          className="px-4 py-3 rounded-lg border border-feedback-danger/30 bg-feedback-danger/10 text-xs font-medium text-feedback-danger"
        >
          {feedbackError}
        </div>
      )}

      {/* Dois cards: Dados pessoais (esquerda) e Horários de atendimento (direita) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <section className="lg:col-span-5 bg-white border border-gray-500 rounded-[10px] p-6 flex flex-col gap-5">
          <div className="flex flex-col gap-0.5">
            <h2 className="text-base font-bold text-gray-200 leading-[140%]">
              Dados pessoais
            </h2>
            <p className="text-xs text-gray-400">
              Defina as informações do perfil de técnico
            </p>
          </div>

          {isEditing && (
            <div className="flex items-center">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={name || "Técnico"}
                  className="w-11 h-11 rounded-full object-cover"
                />
              ) : (
                <div className="w-11 h-11 rounded-full bg-blue-dark text-white text-sm font-bold flex items-center justify-center select-none">
                  {getInitials(name || "TK")}
                </div>
              )}
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="tech-name"
              className="text-xxs font-bold tracking-wider text-gray-400 uppercase"
            >
              Nome
            </label>
            <input
              id="tech-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nome completo"
              className="w-full pb-2 border-b border-gray-500 text-sm text-gray-200 placeholder:text-gray-400 focus:outline-none focus:border-blue-dark bg-transparent"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="tech-email"
              className="text-xxs font-bold tracking-wider text-gray-400 uppercase"
            >
              E-mail
            </label>
            <input
              id="tech-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="exemplo@mail.com"
              className="w-full pb-2 border-b border-gray-500 text-sm text-gray-200 placeholder:text-gray-400 focus:outline-none focus:border-blue-dark bg-transparent"
            />
          </div>

          {!isEditing && (
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="tech-password"
                className="text-xxs font-bold tracking-wider text-gray-400 uppercase"
              >
                Senha
              </label>
              <input
                id="tech-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Defina a senha de acesso"
                className="w-full pb-2 border-b border-gray-500 text-sm text-gray-200 placeholder:text-gray-400 focus:outline-none focus:border-blue-dark bg-transparent"
              />
              <span className="text-xs italic text-gray-400">
                Mínimo de 6 dígitos
              </span>
            </div>
          )}
        </section>

        <section className="lg:col-span-7 bg-white border border-gray-500 rounded-[10px] p-6 flex flex-col gap-5">
          <div className="flex flex-col gap-0.5">
            <h2 className="text-base font-bold text-gray-200 leading-[140%]">
              Horários de atendimento
            </h2>
            <p className="text-xs text-gray-400">
              Selecione os horários de disponibilidade do técnico para
              atendimento
            </p>
          </div>

          <div className="flex flex-col gap-4">
            <HourPeriodGroup
              title="Manhã"
              hours={MORNING_HOURS}
              selectedHours={selectedHours}
              onToggle={handleToggleHour}
            />

            <HourPeriodGroup
              title="Tarde"
              hours={AFTERNOON_HOURS}
              selectedHours={selectedHours}
              onToggle={handleToggleHour}
            />

            <HourPeriodGroup
              title="Noite"
              hours={NIGHT_HOURS}
              selectedHours={selectedHours}
              onToggle={handleToggleHour}
            />
          </div>
        </section>
      </div>
    </form>
  );
}
