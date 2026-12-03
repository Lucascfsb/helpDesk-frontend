import { CircleHelp, Clock, CircleCheck } from "lucide-react";
import type { TicketStatus } from "../types/ticket";

const STATUS_CONFIG: Record<
  TicketStatus,
  {
    label: string;
    containerClass: string;
    icon: typeof CircleHelp;
  }
> = {
  OPEN: {
    label: "Aberto",
    containerClass: "bg-feedback-open/15 text-feedback-open",
    icon: CircleHelp,
  },
  IN_PROGRESS: {
    label: "Em atendimento",
    containerClass: "bg-feedback-progress/15 text-feedback-progress",
    icon: Clock,
  },
  CLOSED: {
    label: "Encerrado",
    containerClass: "bg-feedback-done/15 text-feedback-done",
    icon: CircleCheck,
  },
};

interface Props {
  status: TicketStatus;
  iconOnlyOnMobile?: boolean;
}

export function TicketStatusBadge({ status, iconOnlyOnMobile = false }: Props) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.OPEN;
  const Icon = config.icon;

  return (
    <span
      title={config.label}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full font-bold text-xs leading-none ${
        iconOnlyOnMobile
          ? "w-7 h-7 md:w-auto md:h-auto md:px-2.5 md:py-1.5"
          : "px-2.5 py-1.5"
      } ${config.containerClass}`}
    >
      <Icon size={14} strokeWidth={2.2} className="shrink-0" />
      <span className={iconOnlyOnMobile ? "hidden md:inline" : "inline"}>
        {config.label}
      </span>
    </span>
  );
}
