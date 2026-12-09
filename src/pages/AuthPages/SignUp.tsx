import { useActionState } from "react";
import { Link, useNavigate } from "react-router";
import { z, ZodError } from "zod";
import { AxiosError } from "axios";

import { api } from "../../services/api";

import { Input } from "../../components/Input";
import { Button } from "../../components/Button";

const signUpSchema = z.object({
  name: z.string().min(2, "Informe seu nome completo").trim(),
  email: z.email("E-mail inválido").trim(),
  password: z.string().min(6, "A senha deve ter no mínimo 6 caracteres").trim(),
});

export function SignUp() {
  const [state, formAction, isLoading] = useActionState(signUp, null);
  const navigate = useNavigate();

  async function signUp(_: unknown, formData: FormData) {
    try {
      const data = signUpSchema.parse({
        name: formData.get("name"),
        email: formData.get("email"),
        password: formData.get("password"),
      });

      await api.post("/customers", data);
      navigate("/");
    } catch (error) {
      console.error(error);

      if (error instanceof ZodError) {
        return { message: error.issues[0].message };
      }

      if (error instanceof AxiosError) {
        return {
          message:
            error.response?.data?.message || "Erro ao conectar com o servidor.",
        };
      }

      return {
        message:
          "Ocorreu um erro ao tentar cadastrar. Tente novamente mais tarde.",
      };
    }
  }

  return (
    <div className="w-full max-w-100 flex flex-col gap-4">
      <div className="w-full bg-white border border-gray-500 rounded-[10px] p-7 flex flex-col gap-8">
        <div className="flex flex-col gap-0.5 w-full">
          <h2 className="text-lg font-bold text-gray-200 leading-[140%]">
            Crie sua conta
          </h2>
          <p className="text-xs font-normal text-gray-300 leading-[140%]">
            Informe seu nome, e-mail e senha
          </p>
        </div>

        <form action={formAction} className="w-full flex flex-col gap-4">
          <Input
            name="name"
            required
            legend="Nome"
            type="text"
            placeholder="Digite o nome completo"
          />
          <Input
            name="email"
            required
            legend="E-mail"
            type="email"
            placeholder="exemplo@mail.com"
          />
          <Input
            name="password"
            required
            legend="Senha"
            type="password"
            placeholder="Digite sua senha"
            helperText="Mínimo de 6 dígitos"
          />

          {state?.message && (
            <p className="text-xs font-medium text-feedback-danger text-center">
              {state.message}
            </p>
          )}

          <Button type="submit" isLoading={isLoading} className="w-full mt-2">
            Cadastrar
          </Button>
        </form>
      </div>

      <div className="w-full bg-white border border-gray-500 rounded-[10px] p-7 flex flex-col gap-5">
        <div className="flex flex-col gap-0.5 w-full">
          <h3 className="text-base font-bold text-gray-200 leading-[140%]">
            Já tem uma conta?
          </h3>
          <p className="text-xs font-normal text-gray-300 leading-[140%]">
            Entre agora mesmo
          </p>
        </div>

        <Link
          to="/"
          className="w-full h-10 bg-gray-500 hover:bg-gray-400 text-gray-200 font-bold text-sm rounded-[5px] flex items-center justify-center transition ease-linear"
        >
          Acessar conta
        </Link>
      </div>
    </div>
  );
}
