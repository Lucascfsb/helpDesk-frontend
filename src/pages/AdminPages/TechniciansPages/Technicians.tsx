import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Pencil, Plus } from "lucide-react";

import { api } from "../../../services/api";
import type { Technician } from "../../../types/technician";
import { getInitials } from "../../../utils/formatters";
import { sortHours } from "../../../utils/availability";
import { Button } from "../../../components/Button";

const MOCK_TECHNICIANS: Technician[] = [
  {
    id: "tech-1",
    name: "Carlos Silva",
    email: "carlos.silva@test.com",
    availableHours: [
      "08:00",
      "09:00",
      "10:00",
      "11:00",
      "14:00",
      "15:00",
      "16:00",
      "17:00",
    ],
  },
  {
    id: "tech-2",
    name: "Ana Oliveira",
    email: "ana.oliveira@test.com",
    availableHours: ["13:00", "14:00", "15:00", "16:00"],
  },
  {
    id: "tech-3",
    name: "Cíntia Lúcia",
    email: "cintia.lucia@test.com",
    availableHours: [
      "08:00",
      "09:00",
      "14:00",
      "15:00",
      "18:00",
      "19:00",
      "20:00",
      "21:00",
    ],
  },
  {
    id: "tech-4",
    name: "Marcos Alves",
    email: "marcos.alves@test.com",
    availableHours: [
      "07:00",
      "09:00",
      "11:00",
      "15:00",
      "16:00",
      "17:00",
      "18:00",
      "19:00",
      "20:00",
    ],
  },
];

function AvailabilityPills({ hours }: { hours: string[] }) {
  const ordered = sortHours(hours);
  const visible = ordered.slice(0, 4);
  const remaining = ordered.length - visible.length;

  if (ordered.length === 0) {
    return <span className="text-xs text-gray-400">Sem horários</span>;
  }

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {visible.map((hour) => (
        <span
          key={hour}
          className="px-2.5 py-1 rounded-full border border-gray-500 text-xs text-gray-300 leading-none"
        >
          {hour}
        </span>
      ))}
      {remaining > 0 && (
        <span className="px-2 py-1 rounded-full border border-gray-500 text-xs text-gray-400 leading-none">
          +{remaining}
        </span>
      )}
    </div>
  );
}

export function Technicians() {
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function loadTechnicians() {
      try {
        const response = await api.get<Technician[]>("/technicians");
        setTechnicians(response.data);
      } catch (error) {
        console.warn(
          "Usando técnicos de exemplo enquanto API não responde:",
          error,
        );
        setTechnicians(MOCK_TECHNICIANS);
      } finally {
        setIsLoading(false);
      }
    }

    loadTechnicians();
  }, []);

  function handleCreate() {
    navigate("/tecnicos/novo");
  }

  function handleEdit(technician: Technician) {
    navigate(`/tecnicos/${technician.id}`, { state: { technician } });
  }

  return (
    <div className="w-full flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-bold text-blue-dark leading-[140%]">
          Técnicos
        </h1>

        <Button
          type="button"
          variant="primary"
          onClick={handleCreate}
          className="w-9 h-9 md:w-auto md:h-10 px-0 md:px-4 rounded-lg"
          aria-label="Novo técnico"
        >
          <Plus size={18} />
          <span className="hidden md:inline">Novo</span>
        </Button>
      </div>

      <div className="w-full bg-white border border-gray-500 rounded-[10px] overflow-hidden">
        <div className="w-full overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-500 text-xs font-bold text-gray-400">
                <th className="py-3.5 pl-4 pr-2 md:pl-6 md:pr-3">Nome</th>
                <th className="hidden md:table-cell py-3.5 px-3">E-mail</th>
                <th className="py-3.5 px-2 md:px-3">Disponibilidade</th>
                <th className="py-3.5 pl-2 pr-4 md:pl-3 md:pr-6 w-12" />
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-500 text-sm text-gray-200">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-10 text-center text-gray-400 text-sm"
                  >
                    Carregando técnicos...
                  </td>
                </tr>
              ) : technicians.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-10 text-center text-gray-400 text-sm"
                  >
                    Nenhum técnico cadastrado. Clique em Novo para adicionar.
                  </td>
                </tr>
              ) : (
                technicians.map((technician) => (
                  <tr
                    key={technician.id}
                    className="hover:bg-gray-600/70 transition-colors"
                  >
                    <td className="py-3.5 pl-4 pr-2 md:pl-6 md:pr-3 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        {technician.avatarUrl ? (
                          <img
                            src={technician.avatarUrl}
                            alt={technician.name}
                            className="w-7 h-7 rounded-full object-cover shrink-0"
                          />
                        ) : (
                          <span className="w-7 h-7 rounded-full bg-blue-dark text-white text-xxs font-bold flex items-center justify-center shrink-0">
                            {getInitials(technician.name)}
                          </span>
                        )}
                        <span className="font-bold text-sm text-gray-200">
                          {technician.name}
                        </span>
                      </div>
                    </td>

                    <td className="hidden md:table-cell py-3.5 px-3 text-sm text-gray-300 whitespace-nowrap">
                      {technician.email}
                    </td>

                    <td className="py-3.5 px-2 md:px-3">
                      <AvailabilityPills hours={technician.availableHours} />
                    </td>

                    <td className="py-3.5 pl-2 pr-4 md:pl-3 md:pr-6 text-right whitespace-nowrap">
                      <Button
                        type="button"
                        variant="iconSmall"
                        aria-label={`Editar técnico ${technician.name}`}
                        onClick={() => handleEdit(technician)}
                      >
                        <Pencil size={14} />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
