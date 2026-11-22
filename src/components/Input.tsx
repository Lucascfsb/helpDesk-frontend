type Props = React.ComponentProps<"input"> & {
  legend?: string;
  helperText?: string;
};

export function Input({ legend, helperText, type = "text", ...rest }: Props) {
  return (
    <fieldset className="flex flex-1 flex-col text-gray-200 focus-within:text-blue-base">
      {legend && (
        <legend className="uppercase text-xxs text-inherit">{legend}</legend>
      )}

      <div className="flex flex-col gap-1 mb-4">
        <input
          type={type}
          className="w-full h-10 border-b border-gray-300 text-base text-gray-200 bg-transparent outline-none focus:border-b-2 focus:border-blue-base placeholder-gray-400"
          {...rest}
        />

        {helperText && (
          <span className="text-xs italic text-gray-400 leading-[140%]">
            {helperText}
          </span>
        )}
      </div>
    </fieldset>
  );
}
