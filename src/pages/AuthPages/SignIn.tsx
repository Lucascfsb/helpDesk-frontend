import { useActionState } from "react";
import { Link } from "react-router";
import { z, ZodError } from "zod";
import { AxiosError } from "axios";

import { api } from "../../services/api";
import { useAuth } from "../../hooks/useAuth";

import { Input } from "../../components/Input";
import { Button } from "../../components/Button";

const signInSchema = z.object({
  email: z.email("E-mail inválido").trim(),
  password: z.string().min(6, "A senha deve ter no mínimo 6 caracteres").trim(),
});

export function SignIn() {
  const [state, formAction, isLoading] = useActionState(signIn, null);
  const auth = useAuth();

  async function signIn(_: unknown, formData: FormData) {
    try {
      const data = signInSchema.parse({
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
    <div className="w-full max-w-100 flex flex-col gap-4">
      <div className="w-full bg-white border border-gray-500 rounded-[10px] p-7 flex flex-col gap-8">
        <div className="flex flex-col gap-0.5 w-full">
          <h2 className="text-lg font-bold text-gray-200 leading-[140%]">
            Acesse o portal
          </h2>
          <p className="text-xs font-normal text-gray-300 leading-[140%]">
            Entre usando seu e-mail e senha cadastrados
          </p>
        </div>

        <form action={formAction} className="w-full flex flex-col gap-4">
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
          />

          {state?.message && (
            <p className="text-xs font-medium text-feedback-danger text-center">
              {state.message}
            </p>
          )}

          <Button type="submit" isLoading={isLoading} className="w-full mt-2">
            Entrar
          </Button>
        </form>
      </div>

      <div className="w-full bg-white border border-gray-500 rounded-[10px] p-7 flex flex-col gap-5">
        <div className="flex flex-col gap-0.5 w-full">
          <h3 className="text-base font-bold text-gray-200 leading-[140%]">
            Ainda não tem uma conta?
          </h3>
          <p className="text-xs font-normal text-gray-300 leading-[140%]">
            Cadastre agora mesmo
          </p>
        </div>

        <Link
          to="/signup"
          className="w-full h-10 bg-gray-500 hover:bg-gray-400 text-gray-200 font-bold text-sm rounded-[5px] flex items-center justify-center transition ease-linear"
        >
          Criar conta
        </Link>
      </div>
    </div>
  );
}
