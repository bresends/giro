import { format, isValid, parse } from "date-fns";

/**
 * Valores dos campos de data: `yyyy-MM-dd` ou, com horário, `yyyy-MM-ddTHH:mm` (hora local).
 * Aceita também o que a pessoa digita: `dd/mm/aaaa` ou `dd/mm/aaaa, hh:mm`.
 * Retorna "" para texto vazio e `null` quando o texto não é uma data válida.
 */
export function parseDateInput(value: string, includeTime = false): string | null {
  const text = value.trim();
  if (!text) return "";
  const canonical = includeTime ? "yyyy-MM-dd'T'HH:mm" : "yyyy-MM-dd";
  const patterns = includeTime
    ? [canonical, "dd/MM/yyyy, HH:mm", "dd/MM/yyyy HH:mm"]
    : [canonical, "dd/MM/yyyy"];
  for (const pattern of patterns) {
    const date = parse(text, pattern, new Date());
    if (isValid(date) && format(date, pattern) === text) return format(date, canonical);
  }
  return null;
}

export function calendarDate(value: string): Date | undefined {
  const canonical = parseDateInput(value.slice(0, 10));
  return canonical ? parse(canonical, "yyyy-MM-dd", new Date()) : undefined;
}

export function formatDateInput(value: string, includeTime = false): string {
  const canonical = parseDateInput(value, includeTime);
  if (!canonical) return value;
  const date = calendarDate(canonical);
  if (!date) return value;
  return includeTime
    ? `${format(date, "dd/MM/yyyy")}, ${canonical.slice(11, 16)}`
    : format(date, "dd/MM/yyyy");
}

export function toDateTimeInput(ms: number): string {
  return format(new Date(ms), "yyyy-MM-dd'T'HH:mm");
}

export function fromDateTimeInput(value: string): number | null {
  const canonical = parseDateInput(value, true);
  if (!canonical) return null;
  return parse(canonical, "yyyy-MM-dd'T'HH:mm", new Date()).getTime();
}
