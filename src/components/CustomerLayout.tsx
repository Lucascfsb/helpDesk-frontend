import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router";
import type { LucideIcon } from "lucide-react";
import { ClipboardList, LogOut, Menu, Plus, X } from "lucide-react";

import logoIconSvg from "../assets/iconLight.svg";
import { useAuth } from "../hooks/useAuth";
import { getInitials } from "../utils/formatters";
import { Button } from "./Button";
import { CustomerProfileModal } from "../pages/CustomerPages/CustomerProfileModal";
import { resolveAvatarUrl } from "../utils/resolveAvatarUrl";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Meus chamados", icon: ClipboardList, end: true },
  { to: "/novo-chamado", label: "Criar chamado", icon: Plus },
];

function CustomerBrand() {
  return (
    <div className="flex items-center gap-3 px-2">
      <img src={logoIconSvg} alt="HelpDesk" className="w-8 h-8 md:w-9 md:h-9" />
      <div className="flex flex-col leading-none">
        <span className="font-semibold text-base md:text-lg tracking-tight text-white">
          HelpDesk
        </span>
        <span className="text-xxs font-bold tracking-widest text-blue-light uppercase mt-1">
          CLIENTE
        </span>
      </div>
    </div>
  );
}

function CustomerNavLink({
  item: { to, label, icon: Icon, end },
  onSelect,
}: {
  item: NavItem;
  onSelect?: () => void;
}) {
  return (
    <NavLink
      to={to}
      end={end}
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

function CustomerAvatar({
  name,
  initials,
  avatarUrl,
}: {
  name: string;
  initials: string;
  avatarUrl?: string | null;
}) {
  const [imgError, setImgError] = useState(false);
  const resolvedSrc = resolveAvatarUrl(avatarUrl);

  if (resolvedSrc && !imgError) {
    return (
      <img
        src={resolvedSrc}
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

function CustomerFooter({
  name,
  email,
  initials,
  avatarUrl,
  onOpenProfile,
  onLogout,
}: {
  name: string;
  email: string;
  initials: string;
  avatarUrl?: string | null;
  onOpenProfile: () => void;
  onLogout: () => void;
}) {
  return (
    <div className="pt-4 border-t border-gray-200 px-2 flex flex-col gap-3">
      <button
        type="button"
        onClick={onOpenProfile}
        aria-label="Abrir perfil"
        className="flex items-center gap-3 p-1.5 -mx-1.5 rounded-lg hover:bg-gray-200 transition-colors text-left cursor-pointer"
      >
        <CustomerAvatar name={name} initials={initials} avatarUrl={avatarUrl} />
        <div className="flex flex-col min-w-0">
          <span className="text-sm font-medium text-white truncate">
            {name}
          </span>
          <span className="text-xs text-gray-400 truncate">{email}</span>
        </div>
      </button>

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

export function CustomerLayout() {
  const navigate = useNavigate();
  const { session, remove } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  const user = session?.user;
  const displayName = user?.name ?? "Usuário Cliente";
  const displayEmail = user?.email ?? "user.client@test.com";
  const avatarUrl = (user as { avatarUrl?: string | null } | undefined)
    ?.avatarUrl;
  const initials = getInitials(displayName, "UC");

  function handleOpenProfile() {
    setIsMobileMenuOpen(false);
    setIsProfileModalOpen(true);
  }

  function handleLogout() {
    remove();
    setIsMobileMenuOpen(false);
    navigate("/", { replace: true });
  }

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-gray-100 overflow-hidden">
      {/* Header Mobile */}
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

          <CustomerBrand />
        </div>

        <button
          type="button"
          onClick={handleOpenProfile}
          aria-label="Abrir perfil"
          className="rounded-full cursor-pointer"
        >
          <CustomerAvatar
            name={displayName}
            initials={initials}
            avatarUrl={avatarUrl}
          />
        </button>
      </header>

      {/* Menu Mobile Expansível */}
      {isMobileMenuOpen && (
        <div className="md:hidden px-6 pb-6 pt-2 flex flex-col gap-6 border-b border-gray-200 bg-gray-100">
          <nav className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => (
              <CustomerNavLink
                key={item.to}
                item={item}
                onSelect={() => setIsMobileMenuOpen(false)}
              />
            ))}
          </nav>

          <CustomerFooter
            name={displayName}
            email={displayEmail}
            initials={initials}
            avatarUrl={avatarUrl}
            onOpenProfile={handleOpenProfile}
            onLogout={handleLogout}
          />
        </div>
      )}

      {/* Sidebar Desktop */}
      <aside className="hidden md:flex md:w-64 md:shrink-0 flex-col justify-between py-7 px-4 text-white select-none">
        <div className="flex flex-col gap-8">
          <CustomerBrand />

          <nav className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => (
              <CustomerNavLink key={item.to} item={item} />
            ))}
          </nav>
        </div>

        <CustomerFooter
          name={displayName}
          email={displayEmail}
          initials={initials}
          avatarUrl={avatarUrl}
          onOpenProfile={handleOpenProfile}
          onLogout={handleLogout}
        />
      </aside>

      {/* Área de Conteúdo Principal */}
      <div className="flex-1 min-w-0 flex flex-col md:pt-3">
        <main className="flex-1 w-full bg-gray-600 rounded-t-4xl md:rounded-t-none md:rounded-tl-[20px] px-6 py-7 md:pt-13 md:px-12 md:pb-12 shadow-2xl overflow-y-auto">
          <div className="w-full max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

      <CustomerProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />
    </div>
  );
}
