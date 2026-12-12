import { useEffect, useState, type ChangeEvent, type SubmitEvent } from "react";
import { ArrowLeft, Camera, Trash2, Upload, X } from "lucide-react";

import { api } from "../../services/api";
import { useAuth } from "../../hooks/useAuth";
import { getInitials } from "../../utils/formatters";
import { Button } from "../../components/Button";
import type { User } from "../../types/user";

interface CustomerProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface CustomerProfileUser extends User {
  avatarUrl?: string | null;
}

type ModalView = "profile" | "password";

interface CustomerProfileContentProps {
  sessionToken: string;
  currentUser: CustomerProfileUser;
  onClose: () => void;
  onSaveSession: (data: { token: string; user: CustomerProfileUser }) => void;
}

function CustomerProfileContent({
  sessionToken,
  currentUser,
  onClose,
  onSaveSession,
}: CustomerProfileContentProps) {
  const [view, setView] = useState<ModalView>("profile");

  const [name, setName] = useState(currentUser.name ?? "");
  const [email, setEmail] = useState(currentUser.email ?? "");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    currentUser.avatarUrl ?? null,
  );
  const [removeAvatarRequested, setRemoveAvatarRequested] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!avatarPreview || !avatarPreview.startsWith("blob:")) return;
    return () => {
      URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;

    setErrorMessage(null);
    setSuccessMessage(null);
    setRemoveAvatarRequested(false);
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  }

  function handleRemoveAvatar() {
    setErrorMessage(null);
    setSuccessMessage(null);
    setAvatarFile(null);
    setAvatarPreview(null);
    setRemoveAvatarRequested(true);
  }

  function openPasswordView() {
    setErrorMessage(null);
    setSuccessMessage(null);
    setCurrentPassword("");
    setNewPassword("");
    setView("password");
  }

  function backToProfileView() {
    setErrorMessage(null);
    setSuccessMessage(null);
    setCurrentPassword("");
    setNewPassword("");
    setView("profile");
  }

  async function handleProfileSubmit(event: SubmitEvent) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!name.trim()) {
      setErrorMessage("Informe seu nome.");
      return;
    }

    if (!email.trim()) {
      setErrorMessage("Informe seu e-mail.");
      return;
    }

    setIsSaving(true);

    try {
      let updatedUser: CustomerProfileUser = { ...currentUser };

      const profilePayload: {
        name: string;
        email: string;
        avatarUrl?: null;
      } = {
        name: name.trim(),
        email: email.trim(),
      };

      if (removeAvatarRequested && !avatarFile) {
        profilePayload.avatarUrl = null;
      }

      const profileResponse = await api.put<CustomerProfileUser>(
        `/customers/${currentUser.id}`,
        profilePayload,
      );

      updatedUser = {
        ...updatedUser,
        ...profileResponse.data,
        ...(removeAvatarRequested && !avatarFile ? { avatarUrl: null } : {}),
      };

      if (avatarFile) {
        const formData = new FormData();
        formData.append("avatar", avatarFile);

        const avatarResponse = await api.patch<CustomerProfileUser>(
          `/customers/${currentUser.id}/avatar`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          },
        );

        updatedUser = {
          ...updatedUser,
          ...avatarResponse.data,
        };
      }

      onSaveSession({
        token: sessionToken,
        user: updatedUser,
      });

      onClose();
    } catch (error: unknown) {
      console.error("Erro ao atualizar perfil do cliente:", error);
      const message =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message || "Não foi possível salvar as alterações do perfil.";
      setErrorMessage(message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handlePasswordSubmit(event: SubmitEvent) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!currentPassword.trim()) {
      setErrorMessage("Informe sua senha atual.");
      return;
    }

    if (newPassword.length < 6) {
      setErrorMessage("A nova senha deve ter no mínimo 6 caracteres.");
      return;
    }

    setIsSaving(true);

    try {
      await api.patch(`/customers/${currentUser.id}/password`, {
        currentPassword,
        newPassword,
      });

      setCurrentPassword("");
      setNewPassword("");
      setSuccessMessage("Senha alterada com sucesso.");
      setView("profile");
    } catch (error: unknown) {
      console.error("Erro ao alterar senha do cliente:", error);
      const message =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message || "Não foi possível alterar a senha.";
      setErrorMessage(message);
    } finally {
      setIsSaving(false);
    }
  }

  const initials = getInitials(name || currentUser.name, "UC");

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl border border-gray-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho do modal */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200/70">
          <div className="flex items-center gap-2.5">
            {view === "password" && (
              <button
                type="button"
                onClick={backToProfileView}
                aria-label="Voltar para perfil"
                className="p-1 rounded-lg text-gray-300 hover:text-gray-100 hover:bg-gray-600 transition-colors cursor-pointer"
              >
                <ArrowLeft size={16} />
              </button>
            )}
            <h2
              id="customer-modal-title"
              className="text-base font-bold text-gray-100"
            >
              {view === "profile" ? "Perfil" : "Alterar senha"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-100 hover:bg-gray-600 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {view === "profile" ? (
          <form
            onSubmit={handleProfileSubmit}
            className="p-6 flex flex-col gap-5"
          >
            {/* Avatar + Ações */}
            <div className="flex items-center gap-3">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt={name || "Avatar do cliente"}
                  className="w-12 h-12 rounded-full object-cover shrink-0 border border-gray-200"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-blue-dark text-white text-sm font-semibold flex items-center justify-center shrink-0 select-none">
                  {initials}
                </div>
              )}

              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gray-600 hover:bg-gray-500 text-xs font-semibold text-gray-200 transition-colors cursor-pointer">
                <Upload size={14} />
                <span>Nova imagem</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>

              <button
                type="button"
                onClick={handleRemoveAvatar}
                disabled={!avatarPreview}
                aria-label="Remover foto de perfil"
                title="Remover foto"
                className="p-2 rounded-lg bg-gray-600 hover:bg-gray-500 text-feedback-danger disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <Trash2 size={15} />
              </button>
            </div>

            {/* Nome */}
            <div className="flex flex-col gap-1">
              <label
                htmlFor="customer-profile-name"
                className="text-xxs font-bold tracking-wider text-gray-400 uppercase"
              >
                Nome
              </label>
              <input
                id="customer-profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pb-2 pt-1 bg-transparent border-b border-gray-200 text-sm text-gray-100 focus:outline-none focus:border-blue-dark transition-colors"
              />
            </div>

            {/* E-mail */}
            <div className="flex flex-col gap-1">
              <label
                htmlFor="customer-profile-email"
                className="text-xxs font-bold tracking-wider text-gray-400 uppercase"
              >
                E-mail
              </label>
              <input
                id="customer-profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pb-2 pt-1 bg-transparent border-b border-gray-200 text-sm text-gray-100 focus:outline-none focus:border-blue-dark transition-colors"
              />
            </div>

            {/* Senha + Botão Alterar */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="customer-profile-password-preview"
                  className="text-xxs font-bold tracking-wider text-gray-400 uppercase"
                >
                  Senha
                </label>
                <button
                  type="button"
                  onClick={openPasswordView}
                  className="px-2.5 py-1 rounded-md bg-gray-600 hover:bg-gray-500 text-xs font-semibold text-gray-200 transition-colors cursor-pointer"
                >
                  Alterar
                </button>
              </div>
              <input
                id="customer-profile-password-preview"
                type="password"
                readOnly
                value="••••••••"
                className="w-full pb-2 pt-1 bg-transparent border-b border-gray-200 text-sm text-gray-300 focus:outline-none cursor-default"
              />
            </div>

            {successMessage && (
              <p className="text-xs text-feedback-success font-medium">
                {successMessage}
              </p>
            )}

            {errorMessage && (
              <p
                role="alert"
                className="text-xs text-feedback-danger font-medium"
              >
                {errorMessage}
              </p>
            )}

            <Button
              type="submit"
              disabled={isSaving}
              className="w-full justify-center mt-1"
            >
              {isSaving ? "Salvando..." : "Salvar"}
            </Button>
          </form>
        ) : (
          <form
            onSubmit={handlePasswordSubmit}
            className="p-6 flex flex-col gap-5"
          >
            <div className="flex flex-col gap-1">
              <label
                htmlFor="current-password"
                className="text-xxs font-bold tracking-wider text-gray-400 uppercase"
              >
                Senha atual
              </label>
              <input
                id="current-password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Digite sua senha atual"
                className="w-full pb-2 pt-1 bg-transparent border-b border-gray-200 text-sm text-gray-100 placeholder:text-gray-400 focus:outline-none focus:border-blue-dark transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="new-password"
                className="text-xxs font-bold tracking-wider text-gray-400 uppercase"
              >
                Nova senha
              </label>
              <input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Digite sua nova senha"
                className="w-full pb-2 pt-1 bg-transparent border-b border-gray-200 text-sm text-gray-100 placeholder:text-gray-400 focus:outline-none focus:border-blue-dark transition-colors"
              />
            </div>

            {errorMessage && (
              <p
                role="alert"
                className="text-xs text-feedback-danger font-medium"
              >
                {errorMessage}
              </p>
            )}

            <Button
              type="submit"
              disabled={isSaving}
              className="w-full justify-center mt-1"
            >
              {isSaving ? "Salvando..." : "Salvar"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}

export function CustomerProfileModal({
  isOpen,
  onClose,
}: CustomerProfileModalProps) {
  const { session, save } = useAuth();
  const currentUser = session?.user as CustomerProfileUser | undefined;

  if (!isOpen || !session || !currentUser || !currentUser.id) {
    return null;
  }

  return (
    <CustomerProfileContent
      key={`${currentUser.id}-${currentUser.name}-${currentUser.email}-${currentUser.avatarUrl ?? ""}`}
      sessionToken={session.token}
      currentUser={{ ...currentUser, id: currentUser.id }}
      onClose={onClose}
      onSaveSession={save}
    />
  );
}
