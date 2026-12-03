import { SelectHTMLAttributes, forwardRef, useId } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface SelectOption {
  value: string;
  label: string;
}

interface SimpleSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
}

export const SimpleSelect = forwardRef<HTMLSelectElement, SimpleSelectProps>(
  ({ label, error, options, placeholder, className = "", id, ...props }, ref) => {
    const generatedId = useId();
    const selectId = id ?? generatedId;
    return (
      <div className="flex w-full flex-col gap-2">
        {label && (
          <label htmlFor={selectId} className="text-[13px] font-medium text-giro-fg">
            {label}
            {props.required && <span className="ml-1 text-giro-accent">*</span>}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            aria-invalid={error ? true : undefined}
            className={cn(
              "flex h-11 w-full appearance-none rounded-xl border border-giro-separator bg-white py-2 pr-10 pl-3.5 text-[15px] text-giro-fg outline-none transition-[color,box-shadow] focus-visible:border-giro-accent focus-visible:ring-[3px] focus-visible:ring-giro-accent/25 disabled:cursor-not-allowed disabled:bg-giro-surface-2 disabled:opacity-60 aria-invalid:border-giro-accent",
              className
            )}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-giro-muted" />
        </div>
        {error && <p className="text-[13px] text-giro-accent">{error}</p>}
      </div>
    );
  }
);

SimpleSelect.displayName = "SimpleSelect";
