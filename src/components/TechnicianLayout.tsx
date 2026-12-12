import {
  type ChangeEvent,
  type SubmitEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { NavLink, Outlet, useNavigate } from "react-router";
import {
  ArrowLeft,
  Camera,
  ClipboardList,
  CircleUser,
  LogOut,
  Menu,
  Trash2,
  X,
} from "lucide-react";

import logoImg from "../assets/Logo_IconDark.svg";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import type { Technician } from "../types/technician";
import { getInitials } from "../utils/formatters";
import { sortHours } from "../utils/availability";
import { Button } from "./Button";
import type { User } from "../types/user";

const NAV_ITEMS = [
  {
    to: "/",
    label: "Meus chamados",
    icon: ClipboardList,
    end: true,
  },
];

export function TechnicianLayout() {
  const navigate = useNavigate();
  const { session, remove } = useAuth();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const user: User | undefined = session?.user;

  const [profileName, setProfileName] = useState(user?.name ?? "");
  const [profileEmail, setProfileEmail] = useState(user?.email ?? "");
  const [profileAvatar, setProfileAvatar] = useState<string | null>(
    user?.avatarUrl ?? null,
  );
  const [availableHours, setAvailableHours] = useState<string[]>([]);

  // Modal de Perfil
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Modal de Alterar Senha
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  const userId = session?.user.id;

  useEffect(() => {
    if (!userId) return;

    async function loadTechnicianProfile() {
      try {
        const response = await api.get<Technician[]>("/technicians");
        const current = response.data.find((tech) => tech.id === userId);
        if (current) {
          setProfileName(current.name);
          setProfileEmail(current.email);
          setProfileAvatar(current.avatarUrl ?? null);
          setAvailableHours(sortHours(current.availableHours ?? []));
        }
      } catch (error) {
        console.error("Erro ao carregar perfil do técnico:", error);
      }
    }

    loadTechnicianProfile();
  }, [userId]);

  function handleLogout() {
    remove();
    setIsMobileMenuOpen(false);
    setIsUserMenuOpen(false);
    navigate("/", { replace: true });
  }

  function openProfileModal() {
    setIsUserMenuOpen(false);
    setIsMobileMenuOpen(false);
    setEditName(profileName);
    setEditEmail(profileEmail);
    setAvatarPreview(profileAvatar);
    setAvatarFile(null);
    setProfileError(null);
    setIsProfileModalOpen(true);
  }

  function closeProfileModal() {
    if (isSavingProfile) return;
    if (avatarPreview && avatarPreview.startsWith("blob:")) {
      URL.revokeObjectURL(avatarPreview);
    }
    setIsProfileModalOpen(false);
    setAvatarFile(null);
    setAvatarPreview(null);
    setProfileError(null);
  }

  function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (avatarPreview && avatarPreview.startsWith("blob:")) {
      URL.revokeObjectURL(avatarPreview);
    }

    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  }

  function handleRemoveAvatarPreview() {
    if (avatarPreview && avatarPreview.startsWith("blob:")) {
      URL.revokeObjectURL(avatarPreview);
    }
    setAvatarFile(null);
    setAvatarPreview(null);
  }

  async function handleSaveProfile(event: SubmitEvent) {
    event.preventDefault();
    if (!userId) return;

    setProfileError(null);

    if (!editName.trim() || !editEmail.trim()) {
      setProfileError("Preencha nome e e-mail.");
      return;
    }

    setIsSavingProfile(true);
    try {
      const updatedResponse = await api.put<Technician>(
        `/technicians/${userId}`,
        {
          name: editName.trim(),
          email: editEmail.trim(),
        },
      );

      let nextAvatar = updatedResponse.data.avatarUrl ?? profileAvatar;

      if (avatarFile) {
        const formData = new FormData();
        formData.append("avatar", avatarFile);

        const avatarResponse = await api.patch<Technician>(
          `/technicians/${userId}/avatar`,
          formData,
          {
            headers: { "Content-Type": "multipart/form-data" },
          },
        );
        nextAvatar = avatarResponse.data.avatarUrl ?? nextAvatar;
      } else if (avatarPreview === null) {
        nextAvatar = null;
      }

      setProfileName(updatedResponse.data.name ?? editName.trim());
      setProfileEmail(updatedResponse.data.email ?? editEmail.trim());
      setProfileAvatar(nextAvatar);

      // Atualiza o storage local da sessão para manter consistência após F5
      const rawStorage = localStorage.getItem("@helpdesk:user");
      if (rawStorage) {
        try {
          const parsed = JSON.parse(rawStorage);
          localStorage.setItem(
            "@helpdesk:user",
            JSON.stringify({
              ...parsed,
              name: editName.trim(),
              email: editEmail.trim(),
              avatarUrl: nextAvatar,
            }),
          );
        } catch {
          // Ignora falha de parse
        }
      }

      closeProfileModal();
    } catch (error) {
      console.error("Erro ao atualizar perfil do técnico:", error);
      setProfileError(
        "Não foi possível salvar os dados. Verifique os campos e tente novamente.",
      );
    } finally {
      setIsSavingProfile(false);
    }
  }

  function openPasswordModal() {
    setIsProfileModalOpen(false);
    setOldPassword("");
    setNewPassword("");
    setPasswordError(null);
    setPasswordSuccess(null);
    setIsPasswordModalOpen(true);
  }

  function backToProfileModal() {
    if (isSavingPassword) return;
    setIsPasswordModalOpen(false);
    openProfileModal();
  }

  async function handleSavePassword(event: SubmitEvent) {
    event.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!oldPassword || newPassword.length < 6) {
      setPasswordError(
        "Informe a senha atual e uma nova senha com no mínimo 6 caracteres.",
      );
      return;
    }

    setIsSavingPassword(true);
    try {
      await api.patch("/technicians/password", {
        oldPassword,
        newPassword,
      });

      setPasswordSuccess("Senha alterada com sucesso.");
      setOldPassword("");
      setNewPassword("");
      setTimeout(() => {
        setIsPasswordModalOpen(false);
      }, 900);
    } catch (error) {
      console.error("Erro ao alterar senha:", error);
      setPasswordError(
        "Não foi possível alterar a senha. Verifique se a senha atual está correta.",
      );
    } finally {
      setIsSavingPassword(false);
    }
  }

  return (
    <div className="min-h-screen w-full bg-gray-100 flex flex-col md:flex-row">
      {/* Header Mobile */}
      <header className="md:hidden h-16 px-4 bg-gray-100 flex items-center justify-between shrink-0 relative z-30">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label={isMobileMenuOpen ? "Fechar menu" : "Abrir menu"}
            className="w-10 h-10 rounded-lg bg-gray-200 text-white flex items-center justify-center hover:bg-gray-300/30 transition-colors cursor-pointer"
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <div className="flex items-center gap-2.5">
            <img src={logoImg} alt="HelpDesk" className="w-8 h-8" />
            <div className="flex flex-col leading-none">
              <span className="text-base font-bold text-white tracking-tight">
                HelpDesk
              </span>
              <span className="text-[10px] font-bold tracking-widest text-blue-light uppercase mt-0.5">
                TÉCNICO
              </span>
            </div>
          </div>
        </div>

        {/* Avatar Mobile (abre menu Perfil / Sair) */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsUserMenuOpen((prev) => !prev)}
            aria-label="Menu do técnico"
            className="w-9 h-9 rounded-full bg-blue-dark text-white text-xs font-bold flex items-center justify-center overflow-hidden cursor-pointer"
          >
            {profileAvatar ? (
              <img
                src={profileAvatar}
                alt={profileName}
                className="w-full h-full object-cover"
              />
            ) : (
              getInitials(profileName || "TK")
            )}
          </button>

          {isUserMenuOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-gray-100 border border-gray-200 rounded-xl shadow-xl p-2 z-50">
              <span className="block px-3 py-1.5 text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                Opções
              </span>
              <button
                type="button"
                onClick={openProfileModal}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-200 transition-colors cursor-pointer"
              >
                <CircleUser size={16} />
                <span>Perfil</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-feedback-danger hover:bg-gray-200 transition-colors cursor-pointer"
              >
                <LogOut size={16} />
                <span>Sair</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Dropdown Menu Mobile */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-16 z-40 px-4 pt-2 pb-4 bg-gray-100 border-b border-gray-200 shadow-xl">
          <span className="block px-3 py-2 text-[10px] font-bold tracking-wider text-gray-400 uppercase">
            Menu
          </span>
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setIsMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-blue-base text-white"
                      : "text-gray-400 hover:text-white hover:bg-gray-200"
                  }`
                }
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      )}

      {/* Sidebar Desktop */}
      <aside className="hidden md:flex md:w-50 md:flex-col md:justify-between bg-gray-100 shrink-0 select-none">
        <div>
          <div className="h-20 px-5 flex items-center gap-3">
            <img src={logoImg} alt="HelpDesk" className="w-9 h-9" />
            <div className="flex flex-col leading-none">
              <span className="text-lg font-bold text-white tracking-tight">
                HelpDesk
              </span>
              <span className="text-[10px] font-bold tracking-widest text-blue-light uppercase mt-0.5">
                TÉCNICO
              </span>
            </div>
          </div>

          <nav className="px-3 py-4 flex flex-col gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-blue-base text-white"
                      : "text-gray-400 hover:text-white hover:bg-gray-200"
                  }`
                }
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Rodapé do Técnico (clicável para abrir Perfil) + Sair */}
        <div className="p-3 border-t border-gray-200 flex flex-col gap-2">
          <button
            type="button"
            onClick={openProfileModal}
            title="Abrir perfil do técnico"
            className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-gray-200 transition-colors text-left cursor-pointer"
          >
            {profileAvatar ? (
              <img
                src={profileAvatar}
                alt={profileName}
                className="w-8 h-8 rounded-full object-cover shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-blue-dark text-white text-xs font-bold flex items-center justify-center shrink-0">
                {getInitials(profileName || "TK")}
              </div>
            )}
            <div className="min-w-0 flex flex-col">
              <span className="text-xs font-medium text-white truncate">
                {profileName || "Técnico"}
              </span>
              <span className="text-[11px] text-gray-400 truncate">
                {profileEmail}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-feedback-danger hover:bg-feedback-danger/10 transition-colors cursor-pointer"
          >
            <LogOut size={15} />
            <span>Sair</span>
          </button>
        </div>
      </aside>

      {/* Área de Conteúdo Principal */}
      <main className="flex-1 bg-white md:mt-3 md:rounded-tl-[20px] min-h-[calc(100vh-4rem)] md:min-h-[calc(100vh-0.75rem)] px-5 py-7 md:px-12 md:py-10">
        <div className="max-w-6xl mx-auto">
          <Outlet />
        </div>
      </main>

      {/* Modal 1: Perfil do Técnico */}
      {isProfileModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tech-profile-modal-title"
          onClick={closeProfileModal}
        >
          <div
            className="w-full max-w-md bg-white rounded-[10px] border border-gray-500 shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-500">
              <h2
                id="tech-profile-modal-title"
                className="text-base font-bold text-gray-200"
              >
                Perfil
              </h2>

              <button
                type="button"
                onClick={closeProfileModal}
                aria-label="Fechar modal"
                className="text-gray-300 hover:text-gray-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSaveProfile}
              className="p-6 flex flex-col gap-5"
            >
              {/* Avatar + Nova imagem + Remover */}
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full overflow-hidden shrink-0">
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt={editName || "Técnico"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="w-full h-full bg-blue-dark text-white text-sm font-bold flex items-center justify-center">
                      {getInitials(editName || profileName || "TK")}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-gray-600 hover:bg-gray-500 text-xs font-bold text-gray-200 transition-colors cursor-pointer"
                  >
                    <Camera size={14} />
                    <span>Nova imagem</span>
                  </button>

                  {avatarPreview && (
                    <button
                      type="button"
                      onClick={handleRemoveAvatarPreview}
                      aria-label="Remover imagem"
                      className="w-8 h-8 rounded-lg bg-gray-600 hover:bg-feedback-danger/10 text-feedback-danger flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </div>

              {profileError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-feedback-danger bg-feedback-danger/10 border border-feedback-danger/30 rounded-lg px-3 py-2"
                >
                  {profileError}
                </p>
              )}

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="tech-profile-name"
                  className="text-xxs font-bold tracking-wider text-gray-400 uppercase"
                >
                  Nome
                </label>
                <input
                  id="tech-profile-name"
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full pb-2 border-b border-gray-500 text-sm text-gray-200 focus:outline-none focus:border-blue-dark bg-transparent"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="tech-profile-email"
                  className="text-xxs font-bold tracking-wider text-gray-400 uppercase"
                >
                  E-mail
                </label>
                <input
                  id="tech-profile-email"
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full pb-2 border-b border-gray-500 text-sm text-gray-200 focus:outline-none focus:border-blue-dark bg-transparent"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-xxs font-bold tracking-wider text-gray-400 uppercase">
                  Senha
                </span>
                <div className="flex items-center justify-between pb-2 border-b border-gray-500">
                  <span className="text-sm text-gray-300 tracking-widest">
                    ••••••••
                  </span>
                  <button
                    type="button"
                    onClick={openPasswordModal}
                    className="h-7 px-3 rounded-lg bg-gray-600 hover:bg-gray-500 text-xs font-bold text-gray-200 transition-colors cursor-pointer"
                  >
                    Alterar
                  </button>
                </div>
              </div>

              {/* Disponibilidade (somente leitura conforme Figma) */}
              <div className="flex flex-col gap-2">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-gray-200">
                    Disponibilidade
                  </span>
                  <span className="text-xs text-gray-400">
                    Horários de atendimento definidos pelo admin
                  </span>
                </div>

                {availableHours.length === 0 ? (
                  <span className="text-xs text-gray-400">
                    Nenhum horário configurado.
                  </span>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {availableHours.map((hour) => (
                      <span
                        key={hour}
                        className="px-2.5 py-1 rounded-full border border-gray-500 bg-white text-xs font-medium text-gray-300"
                      >
                        {hour}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-gray-500">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isSavingProfile}
                  className="w-full h-10 justify-center"
                >
                  {isSavingProfile ? "Salvando..." : "Salvar"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Alterar Senha */}
      {isPasswordModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tech-password-modal-title"
          onClick={() => !isSavingPassword && setIsPasswordModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-[10px] border border-gray-500 shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-500">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={backToProfileModal}
                  aria-label="Voltar para perfil"
                  className="text-gray-300 hover:text-gray-100 cursor-pointer"
                >
                  <ArrowLeft size={16} />
                </button>
                <h2
                  id="tech-password-modal-title"
                  className="text-base font-bold text-gray-200"
                >
                  Alterar senha
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  !isSavingPassword && setIsPasswordModalOpen(false)
                }
                aria-label="Fechar modal"
                className="text-gray-300 hover:text-gray-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSavePassword}
              className="p-6 flex flex-col gap-5"
            >
              {passwordError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-feedback-danger bg-feedback-danger/10 border border-feedback-danger/30 rounded-lg px-3 py-2"
                >
                  {passwordError}
                </p>
              )}

              {passwordSuccess && (
                <p
                  role="status"
                  className="text-xs font-medium text-feedback-done bg-feedback-done/10 border border-feedback-done/30 rounded-lg px-3 py-2"
                >
                  {passwordSuccess}
                </p>
              )}

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="tech-old-password"
                  className="text-xxs font-bold tracking-wider text-gray-400 uppercase"
                >
                  Senha atual
                </label>
                <input
                  id="tech-old-password"
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="Digite sua senha atual"
                  className="w-full pb-2 border-b border-gray-500 text-sm text-gray-200 placeholder:text-gray-400 focus:outline-none focus:border-blue-dark bg-transparent"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="tech-new-password"
                  className="text-xxs font-bold tracking-wider text-gray-400 uppercase"
                >
                  Nova senha
                </label>
                <input
                  id="tech-new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Digite sua nova senha"
                  className="w-full pb-2 border-b border-gray-500 text-sm text-gray-200 placeholder:text-gray-400 focus:outline-none focus:border-blue-dark bg-transparent"
                />
                <span className="text-xs italic text-gray-400">
                  Mínimo de 6 dígitos
                </span>
              </div>

              <div className="pt-2 border-t border-gray-500">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isSavingPassword}
                  className="w-full h-10 justify-center"
                >
                  {isSavingPassword ? "Salvando..." : "Salvar"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
