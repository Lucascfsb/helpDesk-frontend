import { useActionState } from "react";
import { z, ZodError } from "zod";
import { AxiosError } from "axios";

import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";

import { Input } from "../components/Input";
import { Button } from "../components/Button";

const signUpSchema = z.object({
  name: z.string("Nome inválido"),
  email: z.string("E-mail inválido"),
  password: z.string().min(6, "A senha deve ter no mínimo 6 caracteres").trim(),
});

export function SignUp() {
  const [state, formAction, isLoading] = useActionState(signUp, null);
  const auth = useAuth();

  async function signUp(_: any, formData: FormData) {
    try {
      const data = signUpSchema.parse({
        name: formData.get("nome"),
        email: formData.get("email"),
        password: formData.get("password"),
      });

      const response = await api.post("/sessions", data);
      auth.save(response.data);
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
          "Ocorreu um erro ao tentar fazer login. Tente novamente mais tarde.",
      };
    }
  }

  return (
    <div className="w-full max-w-100 flex flex-col gap-6">
      <div className="w-full bg-white border border-gray-500 rounded-[10px] p-7 flex flex-col gap-10">
        <div className="flex flex-col gap-0.5 w-full">
          <h2 className="text-[20px] font-bold text-gray-200 leading-[140%]">
            Crie sua conta
          </h2>
          <p className="text-[12px] font-normal text-gray-300 leading-[140%]">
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

          <p className="text-sm font-medium text-feedback-danger text-center">
            {state?.message}
          </p>

          <Button
            type="submit"
            isLoading={isLoading}
            className="w-full h-10 bg-gray-200 hover:bg-gray-300 text-gray-600 font-bold text-[14px] rounded-[5px] mt-2 flex items-center justify-center"
          >
            Cadastrar
          </Button>
        </form>
      </div>

      <div className="w-full bg-white border border-gray-500 rounded-[10px] p-7 flex flex-col gap-6">
        <div className="flex flex-col gap-0.5 w-full">
          <h3 className="text-[16px] font-bold text-gray-200 leading-[140%]">
            Já tem uma conta?
          </h3>
          <p className="text-[12px] font-normal text-gray-300 leading-[140%]">
            Entre agora mesmo
          </p>
        </div>

        <a
          href="/signup"
          className="w-full h-10 bg-gray-500 hover:bg-gray-400 text-gray-200 font-bold text-[14px] rounded-[5px] flex items-center justify-center transition ease-linear"
        >
          Acessar conta
        </a>
      </div>
    </div>
  );
}
