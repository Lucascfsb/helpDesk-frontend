import { Link } from "react-router";

export function NotFound() {
  return (
    <div className="w-screen h-screen flex justify-center items-center bg-gray-600">
      <div className="flex flex-col items-center gap-6">
        <h1 className="text-gray-100 font-bold text-xl">
          Ops! Página não encontrada.
        </h1>
        <Link
          to="/"
          className="font-bold text-sm text-blue-base hover:text-blue-dark transition ease-linear"
        >
          Voltar para a página inicial
        </Link>
      </div>
    </div>
  );
}
