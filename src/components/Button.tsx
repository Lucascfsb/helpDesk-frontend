import { classMerge } from "../utils/classMerge";

type Props = React.ComponentProps<"button"> & {
  isLoading?: boolean;
  variant?: "primary" | "secondary" | "icon" | "iconSmall";
};

const variants = {
  primary:
    "h-10 px-4 bg-gray-200 hover:bg-gray-300 text-gray-600 font-bold text-sm rounded-[5px]",
  secondary:
    "h-10 px-4 bg-gray-500 hover:bg-gray-400 text-gray-200 font-bold text-sm rounded-[5px]",
  icon: "h-10 w-10 bg-gray-200 hover:bg-gray-300 text-gray-600 rounded-[5px]",
  iconSmall:
    "h-7 w-7 bg-gray-500 hover:bg-gray-400 text-gray-200 rounded-[5px]",
};

export function Button({
  children,
  isLoading,
  className,
  type = "button",
  variant = "primary",
  ...rest
}: Props) {
  return (
    <button
      type={type}
      disabled={isLoading}
      className={classMerge([
        "flex items-center justify-center gap-2 cursor-pointer transition ease-linear disabled:opacity-50 disabled:cursor-not-allowed",
        variants[variant],
        isLoading && "cursor-progress",
        className,
      ])}
      {...rest}
    >
      {children}
    </button>
  );
}
