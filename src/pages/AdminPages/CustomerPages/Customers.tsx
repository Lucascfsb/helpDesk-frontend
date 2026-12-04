import {
  type ChangeEvent,
  type SubmitEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { Camera, Pencil, Trash2, X } from "lucide-react";

import { api } from "../../../services/api";
import type { Customer } from "../../../types/customer";
import { getInitials } from "../../../utils/formatters";
import { Button } from "../../../components/Button";

const MOCK_CUSTOMERS: Customer[] = [
  {
    id: "cust-1",
    name: "André Costa",
    email: "andre.costa@client.com",
    avatarUrl: null,
  },
  {
    id: "cust-2",
    name: "Julia Maria",
    email: "julia.maria@client.com",
    avatarUrl: null,
  },
  {
    id: "cust-3",
    name: "Aline Souza",
    email: "aline.souza@client.com",
    avatarUrl: null,
  },
  {
    id: "cust-4",
    name: "Marcelo Andrade",
    email: "marcelo.andrade@client.com",
    avatarUrl: null,
  },
  {
    id: "cust-5",
    name: "Suzane Moura",
    email: "suzane.moura@client.com",
    avatarUrl: null,
  },
];

export function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Estado do modal de edição
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Estado do modal de exclusão
  const [deletingCustomer, setDeletingCustomer] = useState<Customer | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    async function loadCustomers() {
      try {
        const response = await api.get<Customer[]>("/customers");
        setCustomers(response.data);
      } catch (error) {
        console.warn(
          "Usando clientes de exemplo enquanto API não responde:",
          error,
        );
        setCustomers(MOCK_CUSTOMERS);
      } finally {
        setIsLoading(false);
      }
    }

    loadCustomers();
  }, []);

  function openEditModal(customer: Customer) {
    setEditingCustomer(customer);
    setEditName(customer.name);
    setEditEmail(customer.email);
    setAvatarPreview(customer.avatarUrl ?? null);
    setAvatarFile(null);
    setEditError(null);
  }

  function closeEditModal() {
    if (isSaving) return;
    if (avatarPreview && avatarPreview.startsWith("blob:")) {
      URL.revokeObjectURL(avatarPreview);
    }
    setEditingCustomer(null);
    setAvatarFile(null);
    setAvatarPreview(null);
    setEditError(null);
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

  async function handleSaveCustomer(event: SubmitEvent) {
    event.preventDefault();
    if (!editingCustomer) return;

    setEditError(null);

    if (!editName.trim() || !editEmail.trim()) {
      setEditError("Preencha nome e e-mail do cliente.");
      return;
    }

    setIsSaving(true);
    try {
      let updatedCustomer: Customer = {
        ...editingCustomer,
        name: editName.trim(),
        email: editEmail.trim(),
      };

      const infoResponse = await api.patch<Customer>(
        `/customers/${editingCustomer.id}`,
        {
          name: editName.trim(),
          email: editEmail.trim(),
        },
      );
      updatedCustomer = { ...updatedCustomer, ...infoResponse.data };

      if (avatarFile) {
        const formData = new FormData();
        formData.append("avatar", avatarFile);

        const avatarResponse = await api.patch<Customer>(
          `/customers/${editingCustomer.id}/avatar`,
          formData,
          {
            headers: { "Content-Type": "multipart/form-data" },
          },
        );
        updatedCustomer = { ...updatedCustomer, ...avatarResponse.data };
      }

      setCustomers((prev) =>
        prev.map((item) =>
          item.id === editingCustomer.id ? updatedCustomer : item,
        ),
      );
      closeEditModal();
    } catch (error) {
      console.error("Erro ao atualizar cliente:", error);
      setEditError(
        "Não foi possível atualizar os dados do cliente. Verifique os campos e tente novamente.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  function openDeleteModal(customer: Customer) {
    setDeletingCustomer(customer);
    setDeleteError(null);
  }

  function closeDeleteModal() {
    if (isDeleting) return;
    setDeletingCustomer(null);
    setDeleteError(null);
  }

  async function handleConfirmDelete() {
    if (!deletingCustomer) return;

    setIsDeleting(true);
    setDeleteError(null);

    try {
      await api.delete(`/customers/${deletingCustomer.id}`);
      setCustomers((prev) =>
        prev.filter((item) => item.id !== deletingCustomer.id),
      );
      closeDeleteModal();
    } catch (error) {
      console.error("Erro ao excluir cliente:", error);
      setDeleteError("Não foi possível excluir o cliente agora.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="w-full flex flex-col gap-6">
      <h1 className="text-xl font-bold text-blue-dark leading-[140%]">
        Clientes
      </h1>

      <div className="w-full bg-white border border-gray-500 rounded-[10px] overflow-hidden">
        <div className="w-full overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-500 text-xs font-bold text-gray-400">
                <th className="py-3.5 pl-4 pr-2 md:pl-6 md:pr-3">Nome</th>
                <th className="py-3.5 px-2 md:px-3">E-mail</th>
                <th className="py-3.5 pl-2 pr-4 md:pl-3 md:pr-6 w-24" />
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-500 text-sm text-gray-200">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={3}
                    className="py-10 text-center text-gray-400 text-sm"
                  >
                    Carregando clientes...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className="py-10 text-center text-gray-400 text-sm"
                  >
                    Nenhum cliente cadastrado.
                  </td>
                </tr>
              ) : (
                customers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="hover:bg-gray-600/70 transition-colors"
                  >
                    <td className="py-3.5 pl-4 pr-2 md:pl-6 md:pr-3 max-w-36 sm:max-w-xs">
                      <div className="flex items-center gap-2.5">
                        {customer.avatarUrl ? (
                          <img
                            src={customer.avatarUrl}
                            alt={customer.name}
                            className="w-7 h-7 rounded-full object-cover shrink-0"
                          />
                        ) : (
                          <span className="w-7 h-7 rounded-full bg-blue-dark text-white text-xxs font-bold flex items-center justify-center shrink-0">
                            {getInitials(customer.name)}
                          </span>
                        )}
                        <span className="font-bold text-sm text-gray-200 truncate">
                          {customer.name}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-2 md:px-3 text-sm text-gray-300 max-w-36 sm:max-w-sm truncate">
                      {customer.email}
                    </td>

                    <td className="py-3.5 pl-2 pr-4 md:pl-3 md:pr-6 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <Button
                          type="button"
                          variant="iconSmall"
                          aria-label={`Excluir cliente ${customer.name}`}
                          onClick={() => openDeleteModal(customer)}
                          className="text-feedback-danger hover:bg-feedback-danger/10"
                        >
                          <Trash2 size={14} />
                        </Button>

                        <Button
                          type="button"
                          variant="iconSmall"
                          aria-label={`Editar cliente ${customer.name}`}
                          onClick={() => openEditModal(customer)}
                        >
                          <Pencil size={14} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Edição de Cliente */}
      {editingCustomer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-customer-title"
          onClick={closeEditModal}
        >
          <div
            className="w-full max-w-md bg-white rounded-[10px] border border-gray-500 shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-500">
              <h2
                id="edit-customer-title"
                className="text-base font-bold text-gray-200"
              >
                Cliente
              </h2>

              <button
                type="button"
                onClick={closeEditModal}
                aria-label="Fechar modal"
                className="text-gray-300 hover:text-gray-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSaveCustomer}
              className="p-6 flex flex-col gap-5"
            >
              {/* Avatar com opção de troca */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Alterar foto do cliente"
                  className="relative group w-12 h-12 rounded-full overflow-hidden focus:outline-none focus:ring-2 focus:ring-blue-dark cursor-pointer shrink-0"
                >
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt={editName || "Cliente"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="w-full h-full bg-blue-dark text-white text-sm font-bold flex items-center justify-center">
                      {getInitials(editName || editingCustomer.name)}
                    </span>
                  )}

                  <span className="absolute inset-0 bg-black/45 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Camera size={16} />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs font-bold text-blue-dark hover:underline cursor-pointer"
                >
                  Alterar foto
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </div>

              {editError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-feedback-danger bg-feedback-danger/10 border border-feedback-danger/30 rounded-lg px-3 py-2"
                >
                  {editError}
                </p>
              )}

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="customer-name"
                  className="text-xxs font-bold tracking-wider text-gray-400 uppercase"
                >
                  Nome
                </label>
                <input
                  id="customer-name"
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Nome completo"
                  className="w-full pb-2 border-b border-gray-500 text-sm text-gray-200 placeholder:text-gray-400 focus:outline-none focus:border-blue-dark bg-transparent"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="customer-email"
                  className="text-xxs font-bold tracking-wider text-gray-400 uppercase"
                >
                  E-mail
                </label>
                <input
                  id="customer-email"
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  placeholder="exemplo@mail.com"
                  className="w-full pb-2 border-b border-gray-500 text-sm text-gray-200 placeholder:text-gray-400 focus:outline-none focus:border-blue-dark bg-transparent"
                />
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

      {/* Modal de Confirmação de Exclusão */}
      {deletingCustomer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-customer-title"
          onClick={closeDeleteModal}
        >
          <div
            className="w-full max-w-md bg-white rounded-[10px] border border-gray-500 shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-500">
              <h2
                id="delete-customer-title"
                className="text-base font-bold text-gray-200"
              >
                Excluir cliente
              </h2>

              <button
                type="button"
                onClick={closeDeleteModal}
                aria-label="Fechar modal"
                className="text-gray-300 hover:text-gray-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-4">
              <p className="text-sm text-gray-200 leading-[140%]">
                Deseja realmente excluir{" "}
                <strong className="font-bold">{deletingCustomer.name}</strong>?
              </p>

              <p className="text-sm text-gray-300 leading-[140%]">
                Ao excluir, todos os chamados deste cliente serão removidos e
                esta ação não poderá ser desfeita.
              </p>

              {deleteError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-feedback-danger bg-feedback-danger/10 border border-feedback-danger/30 rounded-lg px-3 py-2"
                >
                  {deleteError}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 px-6 py-4 border-t border-gray-500">
              <Button
                type="button"
                variant="secondary"
                disabled={isDeleting}
                onClick={closeDeleteModal}
                className="w-full h-10 justify-center"
              >
                Cancelar
              </Button>

              <Button
                type="button"
                variant="primary"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="w-full h-10 justify-center"
              >
                {isDeleting ? "Excluindo..." : "Sim, excluir"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
