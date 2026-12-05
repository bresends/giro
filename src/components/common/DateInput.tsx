import { useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ComboboxSelect } from "@/components/common/ComboboxSelect";
import { GiroButton } from "@/components/giro/giro-button";
import { calendarDate, formatDateInput, parseDateInput } from "@/lib/dateInput";
import { cn } from "@/lib/utils";

type DateInputProps = Omit<
  ComponentProps<"input">,
  "type" | "value" | "defaultValue" | "onChange" | "min" | "max"
> & {
  /** `yyyy-MM-dd`, ou `yyyy-MM-ddTHH:mm` com `includeTime`; texto incompleto é repassado como digitado. */
  value: string;
  onValueChange: (value: string) => void;
  includeTime?: boolean;
  calendarLabel: string;
  clearable?: boolean;
  min?: string;
  max?: string;
  groupClassName?: string;
  leading?: ReactNode;
};

const hours = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, "0"));
const minutes = Array.from({ length: 60 }, (_, minute) => String(minute).padStart(2, "0"));
const hourOptions = hours.map((hour) => ({ value: hour, label: hour }));
const minuteOptions = minutes.map((minute) => ({ value: minute, label: minute }));

export function DateInput({
  value,
  onValueChange,
  includeTime = false,
  calendarLabel,
  clearable = true,
  min,
  max,
  disabled,
  className,
  groupClassName,
  leading,
  placeholder,
  ...props
}: DateInputProps) {
  const [open, setOpen] = useState(false);
  const [openedFromInput, setOpenedFromInput] = useState(false);
  const anchor = useRef<HTMLDivElement>(null);
  const generatedId = useId();
  const canonical = parseDateInput(value, includeTime) || "";
  const selected = calendarDate(canonical);
  const minimum = min ? calendarDate(min) : undefined;
  const maximum = max ? calendarDate(max) : undefined;
  const time = canonical.slice(11, 16) || format(new Date(), "HH:mm");

  function selectDate(date: Date | undefined) {
    if (!date) return;
    const day = format(date, "yyyy-MM-dd");
    onValueChange(includeTime ? `${day}T${time}` : day);
    if (!includeTime) setOpen(false);
  }

  function selectTime(part: "hour" | "minute", next: string) {
    const day = canonical.slice(0, 10) || format(new Date(), "yyyy-MM-dd");
    const hour = part === "hour" ? next : time.slice(0, 2);
    const minute = part === "minute" ? next : time.slice(3, 5);
    onValueChange(`${day}T${hour}:${minute}`);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <InputGroup
          ref={anchor}
          data-disabled={disabled || undefined}
          className={cn(
            "h-11 cursor-text has-disabled:cursor-not-allowed has-disabled:bg-giro-surface-2",
            open && "border-giro-accent ring-[3px] ring-giro-accent/25",
            groupClassName,
          )}
          onClick={(event) => {
            if (disabled || (event.target instanceof Element && event.target.closest("button"))) return;
            setOpenedFromInput(true);
            setOpen(true);
          }}
        >
          {leading && (
            <InputGroupAddon align="inline-start" className="pr-0 text-sm font-normal text-giro-muted">
              {leading}
            </InputGroupAddon>
          )}
          <InputGroupInput
            {...props}
            type="text"
            autoComplete="off"
            disabled={disabled}
            value={formatDateInput(value, includeTime)}
            placeholder={placeholder ?? (includeTime ? "dd/mm/aaaa, hh:mm" : "dd/mm/aaaa")}
            className={cn("h-full px-3.5 text-[15px] tabular-nums placeholder:text-giro-muted", className)}
            onChange={(event) =>
              onValueChange(parseDateInput(event.target.value, includeTime) ?? event.target.value)
            }
            onKeyDown={(event) => {
              props.onKeyDown?.(event);
              if (event.altKey && event.key === "ArrowDown") {
                event.preventDefault();
                setOpenedFromInput(false);
                setOpen(true);
              }
            }}
          />
          <InputGroupAddon align="inline-end">
            <PopoverTrigger asChild>
              <InputGroupButton
                size="icon-sm"
                className="rounded-full text-giro-muted hover:bg-giro-default hover:text-giro-fg"
                aria-label={calendarLabel}
                disabled={disabled}
                onClick={() => setOpenedFromInput(false)}
              >
                <CalendarIcon />
              </InputGroupButton>
            </PopoverTrigger>
          </InputGroupAddon>
        </InputGroup>
      </PopoverAnchor>
      <PopoverContent
        align="start"
        collisionPadding={16}
        aria-label={calendarLabel}
        className="giro-ui w-72 max-w-[calc(100vw-2rem)] p-0"
        onOpenAutoFocus={(event) => {
          if (openedFromInput) event.preventDefault();
        }}
        onInteractOutside={(event) => {
          if (event.target instanceof Node && anchor.current?.contains(event.target)) event.preventDefault();
        }}
      >
        <Calendar
          className="w-full p-3 [--cell-size:--spacing(8)]"
          classNames={{
            month_caption: "flex h-(--cell-size) w-full items-center px-(--cell-size)",
            month: "flex w-full flex-col gap-2",
            week: "mt-1 flex w-full",
          }}
          mode="single"
          required
          locale={ptBR}
          selected={selected}
          defaultMonth={selected ?? maximum ?? new Date()}
          disabled={[
            ...(minimum ? [{ before: minimum }] : []),
            ...(maximum ? [{ after: maximum }] : []),
          ]}
          onSelect={selectDate}
        />
        {includeTime && (
          <div className="flex items-center gap-2 border-t border-giro-separator px-3 py-2.5">
            <span className="mr-auto text-[13px] font-medium">Horário</span>
            <div className="w-[76px]">
              <ComboboxSelect
                id={`${generatedId}-hora`}
                aria-label="Hora"
                value={canonical ? time.slice(0, 2) : ""}
                options={hourOptions}
                onValueChange={(hour) => selectTime("hour", hour)}
                placeholder="--"
                emptyMessage="Hora inválida."
                className="h-9 tabular-nums"
              />
            </div>
            <span aria-hidden className="font-semibold text-giro-muted">:</span>
            <div className="w-[76px]">
              <ComboboxSelect
                id={`${generatedId}-minuto`}
                aria-label="Minuto"
                value={canonical ? time.slice(3, 5) : ""}
                options={minuteOptions}
                onValueChange={(minute) => selectTime("minute", minute)}
                placeholder="--"
                emptyMessage="Minuto inválido."
                className="h-9 tabular-nums"
              />
            </div>
          </div>
        )}
        <div className={cn("flex gap-3 border-t border-giro-separator px-3 py-2.5", clearable ? "justify-between" : "justify-end")}>
          {clearable && (
            <GiroButton
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                onValueChange("");
                setOpen(false);
              }}
            >
              Limpar
            </GiroButton>
          )}
          <GiroButton type="button" variant="primary" size="sm" onClick={() => setOpen(false)}>
            Concluir
          </GiroButton>
        </div>
      </PopoverContent>
    </Popover>
  );
}
