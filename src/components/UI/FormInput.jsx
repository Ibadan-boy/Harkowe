import { forwardRef, useId } from "react";

const FormInput = forwardRef(function FormInput(
  { label, error, icon, onIconClick, iconLabel, className = "", id, ...props },
  ref
) {
  const autoId = useId();
  const inputId = id ?? autoId;

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-white-700">
          {label}
        </label>
      )}

      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={`w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 ${
            icon ? "pr-10 text-white" : ""
          } ${
            error
              ? "border-red-500 focus:ring-red-200"
              : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
          } ${className}`}
          {...props}
        />

        {icon &&
          (onIconClick ? (
            <button
              type="button"
              onClick={onIconClick}
              aria-label={iconLabel}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 hover:text-gray-700"
            >
              {icon}
            </button>
          ) : (
            <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
              {icon}
            </span>
          ))}
      </div>

      {error && (
        <p id={`${inputId}-error`} className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
});

export default FormInput;