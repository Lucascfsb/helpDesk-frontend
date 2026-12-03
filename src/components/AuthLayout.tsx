import { Outlet } from "react-router";

import logoSvg from "../assets/logo.svg";
import backgroundImage from "../assets/background.png";

export function AuthLayout() {
  return (
    <div className="min-h-screen w-full relative flex flex-col md:flex-row bg-blue-dark overflow-x-hidden">
      <img
        src={backgroundImage}
        alt="Background"
        className="fixed inset-0 w-full h-full object-cover z-0 pointer-events-none"
      />

      <div className="hidden md:block md:flex-1" />

      <div className="relative z-10 w-full md:w-170 min-h-screen flex flex-col pt-8 md:pt-3 md:ml-auto">
        <div className="flex-1 w-full bg-white rounded-t-4xl md:rounded-t-none md:rounded-tl-[20px] flex flex-col items-center py-8 px-6 md:py-12 md:px-30 shadow-2xl">
          <div className="flex items-center justify-center mb-6 md:mb-8">
            <img
              src={logoSvg}
              alt="HelpDesk"
              className="w-42 h-12 object-contain"
            />
          </div>

          <div className="w-full max-w-100 flex flex-col items-center">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
