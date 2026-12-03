import { useState } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Calendar as CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface DatePickerProps {
  id?: string;
  value?: Date;
  onChange: (date: Date | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function DatePicker({
  id,
  value,
  onChange,
  placeholder = "Selecione uma data",
  disabled = false,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          disabled={disabled}
          className={cn(
            "flex h-11 w-full items-center gap-2.5 rounded-xl border border-giro-separator bg-white px-3.5 text-left text-[15px] text-giro-fg outline-none transition-[color,box-shadow] focus-visible:border-giro-accent focus-visible:ring-[3px] focus-visible:ring-giro-accent/25 disabled:cursor-not-allowed disabled:bg-giro-surface-2 disabled:opacity-60 data-[state=open]:border-giro-accent",
            !value && "text-giro-muted"
          )}
        >
          <CalendarIcon className="size-4 shrink-0 text-giro-muted" />
          <span className="truncate">{value ? format(value, "PPP", { locale: ptBR }) : placeholder}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-2" align="start">
        <Calendar
          mode="single"
          selected={value}
          defaultMonth={value}
          onSelect={(date) => {
            onChange(date);
            setOpen(false);
          }}
          locale={ptBR}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
}
