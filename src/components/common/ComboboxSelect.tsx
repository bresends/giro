import { useCallback, useId, useState } from "react";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { giroCombobox } from "@/components/giro/styles";
import { cn } from "@/lib/utils";

export interface ComboboxSelectOption {
  value: string;
  label: string;
}

interface ComboboxSelectProps {
  id?: string;
  label?: string;
  error?: string;
  options: ComboboxSelectOption[];
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  emptyMessage?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}

export function ComboboxSelect({
  id,
  label,
  error,
  options,
  value,
  onValueChange,
  placeholder,
  emptyMessage = "Nenhuma opção encontrada.",
  required,
  disabled,
  className,
  "aria-label": ariaLabel,
}: ComboboxSelectProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [dialogContainer, setDialogContainer] = useState<HTMLElement | undefined>(undefined);

  // Dentro de um Dialog modal, o popup precisa ser renderizado no próprio Dialog (ou no Popover aberto
  // sobre ele) para continuar clicável.
  const wrapperRef = useCallback((node: HTMLDivElement | null) => {
    setDialogContainer(
      node?.closest<HTMLElement>("[data-slot=popover-content], [data-slot=dialog-content]") ?? undefined,
    );
  }, []);

  const selected = options.find((option) => option.value === value) ?? null;

  return (
    <div ref={wrapperRef} className="flex w-full flex-col gap-2">
      {label && (
        <label htmlFor={inputId} className="text-[13px] font-medium text-giro-fg">
          {label}
          {required && <span className="ml-1 text-giro-accent">*</span>}
        </label>
      )}
      <Combobox
        items={options}
        value={selected}
        onValueChange={(option: ComboboxSelectOption | null) => {
          if (option) onValueChange(option.value);
        }}
        disabled={disabled}
      >
        <ComboboxInput
          id={inputId}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          aria-label={ariaLabel}
          aria-invalid={error ? true : undefined}
          className={cn(giroCombobox, "disabled:bg-giro-surface-2", className)}
        />
        <ComboboxContent container={dialogContainer} className="giro-ui font-giro">
          <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
          <ComboboxList>
            {(option: ComboboxSelectOption) => (
              <ComboboxItem key={option.value} value={option}>
                {option.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      {error && <p className="text-[13px] text-giro-accent">{error}</p>}
    </div>
  );
}
