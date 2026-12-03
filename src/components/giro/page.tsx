import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

/** Contêiner das páginas na direção "Placar": mesma largura e respiros da guarita. */
export function PageContainer({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-4 pt-6 pb-14 sm:px-6 lg:px-10 lg:pt-8", className)}>
      {children}
    </div>
  );
}

/** Cabeçalho de página igual ao da guarita: título de 30px, linha de apoio e ações à direita. */
export function PageHeader({
  title,
  description,
  actions,
  back,
  meta,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  back?: { to: string; label: string };
  meta?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4">
      {back && (
        <Link
          to={back.to}
          className="inline-flex w-fit items-center gap-1.5 rounded-full text-sm font-medium text-giro-muted hover:text-giro-fg focus-visible:outline-2 focus-visible:outline-giro-accent"
        >
          <ArrowLeft className="size-4" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[30px] font-semibold tracking-[-0.6px]">{title}</h1>
            {meta}
          </div>
          {description && <p className="text-sm text-giro-muted">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
      </div>
    </div>
  );
}

/** Contador em pílula ao lado dos títulos de seção. */
export function CountChip({ value }: { value: number }) {
  return (
    <span className="inline-flex h-[22px] items-center rounded-full bg-giro-default px-2 text-xs font-semibold tabular-nums">
      {value}
    </span>
  );
}

/** Título de seção (17px) com contador e ações opcionais, como "Em trânsito agora". */
export function SectionHeader({
  id,
  title,
  count,
  actions,
  description,
}: {
  id?: string;
  title: ReactNode;
  count?: number;
  actions?: ReactNode;
  description?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2.5">
          <h2 id={id} className="text-[17px] font-semibold">
            {title}
          </h2>
          {count !== undefined && <CountChip value={count} />}
        </div>
        {description && <p className="text-[13px] text-giro-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/** Superfície branca padrão (cards, painéis e tabelas). */
export const giroPanel = "rounded-[20px] bg-white";

/** Estado vazio no formato das "Últimas saídas". */
export function EmptyState({ title, description, action }: { title: ReactNode; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className={cn(giroPanel, "flex flex-col items-center gap-1 px-5 py-10 text-center")}>
      <p className="text-[15px] font-semibold">{title}</p>
      {description && <p className="text-[13px] text-giro-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** Métrica do "Resumo do plantão": rótulo pequeno, número de 26px e linha de apoio. */
export function Metric({ label, value, sub, tone }: { label: ReactNode; value: ReactNode; sub?: ReactNode; tone?: "accent" | "warning" | "success" }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="text-xs text-giro-muted">{label}</dt>
      <dd
        className={cn(
          "text-[26px] font-bold tracking-[-0.5px] tabular-nums",
          tone === "accent" && "text-giro-accent",
          tone === "warning" && "text-giro-amber",
          tone === "success" && "text-giro-success",
        )}
      >
        {value}
      </dd>
      {sub && <dd className="text-xs text-giro-muted">{sub}</dd>}
    </div>
  );
}

/** Painel branco com as métricas lado a lado (até 5 no desktop). */
export function MetricsPanel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <dl className={cn("grid grid-cols-2 gap-x-6 gap-y-5 rounded-3xl bg-white px-6 py-5 md:grid-cols-3 xl:grid-cols-5 xl:gap-10", className)}>
      {children}
    </dl>
  );
}
