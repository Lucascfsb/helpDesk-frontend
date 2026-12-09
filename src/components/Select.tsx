import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly SelectOption[];
  placeholder?: string;
  error?: string;
  disabled?: boolean;
}

export function Select({
  label,
  value,
  onChange,
  options,
  placeholder = "Selecione...",
  error,
  disabled = false,
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const buttonId = useId();

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative flex flex-col gap-1.5">
      <label
        htmlFor={buttonId}
        className={`text-xxs font-bold tracking-wider uppercase transition-colors ${
          error
            ? "text-feedback-danger"
            : isOpen
              ? "text-blue-dark"
              : "text-gray-400"
        }`}
      >
        {label}
      </label>

      <button
        id={buttonId}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full pb-2 border-b text-sm flex items-center justify-between gap-2 text-left bg-transparent transition-colors focus:outline-none ${
          error
            ? "border-feedback-danger"
            : isOpen
              ? "border-blue-dark"
              : "border-gray-500 focus:border-blue-dark"
        } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
      >
        <span className={selectedOption ? "text-gray-200" : "text-gray-400"}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>

        <ChevronDown
          size={16}
          className={`shrink-0 transition-transform duration-150 ${
            isOpen ? "rotate-180 text-blue-dark" : "text-gray-400"
          }`}
        />
      </button>

      {isOpen && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-white border border-gray-500 rounded-[10px] shadow-xl py-1.5 max-h-52 overflow-y-auto"
        >
          {options.map((option) => {
            const isSelected = option.value === value;

            return (
              <li
                key={option.value}
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`px-3.5 py-2.5 text-sm flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                  isSelected
                    ? "font-bold text-gray-200 bg-gray-600/60"
                    : "font-normal text-gray-300 hover:bg-gray-600 hover:text-gray-200"
                }`}
              >
                <span>{option.label}</span>
                {isSelected && (
                  <Check size={15} className="text-blue-dark shrink-0" />
                )}
              </li>
            );
          })}
        </ul>
      )}

      {error && (
        <span className="text-xs italic text-feedback-danger">{error}</span>
      )}
    </div>
  );
}
