import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router";
import type { LucideIcon } from "lucide-react";
import {
  Briefcase,
  ClipboardList,
  LogOut,
  Menu,
  Users,
  Wrench,
  X,
} from "lucide-react";

import logoIconSvg from "../assets/iconLight.svg";
import { api } from "../services/api";
import { getInitials } from "../utils/formatters";
import { Button } from "./Button";
import { useAuth } from "../hooks/useAuth";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

interface LoggedUser {
  name: string;
  email: string;
  avatarUrl?: string | null;
}

const NAV_ITEMS: NavItem[] = [
  { to: "/chamados", label: "Chamados", icon: ClipboardList },
  { to: "/tecnicos", label: "Técnicos", icon: Users },
  { to: "/clientes", label: "Clientes", icon: Briefcase },
  { to: "/servicos", label: "Serviços", icon: Wrench },
];

function getStoredUser(): LoggedUser {
  try {
    const raw =
      localStorage.getItem("@helpdesk:user") ?? localStorage.getItem("user");
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LoggedUser>;
      if (parsed.name && parsed.email) {
        return {
          name: parsed.name,
          email: parsed.email,
          avatarUrl: parsed.avatarUrl ?? null,
        };
      }
    }
  } catch {
    // Ignora falha de parse
  }

  return {
    name: "Usuário Adm",
    email: "user.adm@test.com",
    avatarUrl: null,
  };
}

function AdminNavLink({
  item: { to, label, icon: Icon },
  onSelect,
}: {
  item: NavItem;
  onSelect?: () => void;
}) {
  return (
    <NavLink
      to={to}
      onClick={onSelect}
      className={({ isActive }) =>
        `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
          isActive
            ? "bg-blue-dark text-white shadow-sm"
            : "text-gray-400 hover:bg-gray-200 hover:text-gray-600"
        }`
      }
    >
      <Icon size={18} strokeWidth={1.8} />
      <span>{label}</span>
    </NavLink>
  );
}

function AdminBrand() {
  return (
    <div className="flex items-center gap-3 px-2">
      <img src={logoIconSvg} alt="HelpDesk" className="w-8 h-8 md:w-9 md:h-9" />
      <div className="flex flex-col leading-none">
        <span className="font-semibold text-base md:text-lg tracking-tight text-white">
          HelpDesk
        </span>
        <span className="text-xxs font-bold tracking-widest text-blue-light uppercase mt-1">
          ADMIN
        </span>
      </div>
    </div>
  );
}

function UserAvatar({
  name = "Usuário Adm",
  initials = "UA",
  avatarUrl,
}: {
  name?: string;
  initials?: string;
  avatarUrl?: string | null;
}) {
  const [imgError, setImgError] = useState(false);

  const showImage = Boolean(avatarUrl) && !imgError;

  if (showImage && avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        onError={() => setImgError(true)}
        className="w-9 h-9 rounded-full object-cover shrink-0"
      />
    );
  }

  return (
    <div
      title={name}
      className="w-9 h-9 rounded-full bg-blue-dark text-white text-xs font-semibold flex items-center justify-center shrink-0 select-none"
    >
      {initials}
    </div>
  );
}

function AdminUserFooter({
  user,
  onLogout,
}: {
  user: LoggedUser;
  onLogout: () => void;
}) {
  const initials = getInitials(user.name, "UA");

  return (
    <div className="pt-4 border-t border-gray-200 px-2 flex flex-col gap-3">
      {/* Bloco estático do usuário */}
      <div className="flex items-center gap-3">
        <UserAvatar
          name={user.name}
          initials={initials}
          avatarUrl={user.avatarUrl}
        />
        <div className="flex flex-col min-w-0">
          <span className="text-sm font-medium text-white truncate">
            {user.name}
          </span>
          <span className="text-xs text-gray-400 truncate">{user.email}</span>
        </div>
      </div>

      {/* Botão Sair logo abaixo */}
      <button
        type="button"
        onClick={onLogout}
        className="flex items-center gap-2.5 px-2 py-2 rounded-lg text-sm font-medium text-feedback-danger hover:bg-gray-200 transition-colors cursor-pointer w-fit"
      >
        <LogOut size={16} />
        <span>Sair</span>
      </button>
    </div>
  );
}

export function AdminLayout() {
  const navigate = useNavigate();
  const { remove } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const user = getStoredUser();
  const userInitials = getInitials(user.name, "UA");

  function handleLogout() {
    remove();
    localStorage.removeItem("@helpdesk:token");
    localStorage.removeItem("@helpdesk:user");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");

    delete api.defaults.headers.common.Authorization;

    setIsMobileMenuOpen(false);
    navigate("/", { replace: true });
  }

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-gray-100 overflow-hidden">
      {/* Header Mobile (Mobile-First) */}
      <header className="flex md:hidden items-center justify-between px-4 py-4 text-white shrink-0">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="iconSmall"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label={isMobileMenuOpen ? "Fechar menu" : "Abrir menu"}
            className="bg-gray-200 hover:bg-gray-300 text-gray-400 hover:text-white"
          >
            {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </Button>

          <AdminBrand />
        </div>

        <UserAvatar
          name={user.name}
          initials={userInitials}
          avatarUrl={user.avatarUrl}
        />
      </header>

      {/* Menu Mobile Expansível */}
      {isMobileMenuOpen && (
        <div className="md:hidden px-6 pb-6 pt-2 flex flex-col gap-6 border-b border-gray-200 bg-gray-100">
          <nav className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => (
              <AdminNavLink
                key={item.to}
                item={item}
                onSelect={() => setIsMobileMenuOpen(false)}
              />
            ))}
          </nav>

          <AdminUserFooter user={user} onLogout={handleLogout} />
        </div>
      )}

      {/* Sidebar Desktop */}
      <aside className="hidden md:flex md:w-64 md:shrink-0 flex-col justify-between py-7 px-4 text-white select-none">
        <div className="flex flex-col gap-8">
          <AdminBrand />

          <nav className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => (
              <AdminNavLink key={item.to} item={item} />
            ))}
          </nav>
        </div>

        <AdminUserFooter user={user} onLogout={handleLogout} />
      </aside>

      {/* Área de Conteúdo Principal */}
      <div className="flex-1 min-w-0 flex flex-col md:pt-3">
        <main className="flex-1 w-full bg-gray-600 rounded-t-4xl md:rounded-t-none md:rounded-tl-[20px] px-6 py-7 md:pt-13 md:px-12 md:pb-12 shadow-2xl overflow-y-auto">
          <div className="w-full max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
