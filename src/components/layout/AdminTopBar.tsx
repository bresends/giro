import { ChevronDown, FileText } from "lucide-react";
import { Shield } from "@gravity-ui/icons";
import { Link, useLocation } from "react-router-dom";
import { GiroBrand } from "@/components/giro/GiroLogo";
import { IconChecklist, IconSair } from "@/components/giro/icons";
import { UserAvatar } from "@/components/giro/UserAvatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const NAVIGATION = [
  { name: "Visão geral", path: "/admin" },
  { name: "Viaturas", path: "/vehicles" },
  { name: "Movimentações", path: "/movements" },
  { name: "Manutenções", path: "/maintenance" },
  { name: "Problemas", path: "/issues" },
  { name: "Checklists", path: "/admin/checklists" },
  { name: "Configurações", path: "/settings" },
];

function isActive(pathname: string, path: string) {
  if (path === "/admin") return pathname === "/admin";
  return pathname === path || pathname.startsWith(path + "/");
}

/** Topbar do admin na direção "Placar": mesma barra da guarita, com as seções logo abaixo. */
export function AdminTopBar({
  userLabel,
  userImage,
  onSignOut,
}: {
  userLabel: string | null;
  userImage?: string | null;
  onSignOut: () => void;
}) {
  const { pathname } = useLocation();

  return (
    <header className="sticky top-0 z-40 border-b border-giro-separator bg-white lg:bg-giro-bg">
      <div className="mx-auto flex h-[55px] max-w-[1440px] items-center justify-between px-4 lg:h-15.75 lg:px-10">
        <div className="flex min-w-0 items-center gap-2.5 lg:gap-3">
          <Link to="/admin" aria-label="GIRO, ir para a visão geral" className="rounded-lg focus-visible:outline-2 focus-visible:outline-giro-accent">
            <span className="lg:hidden"><GiroBrand size="sm" /></span>
            <span className="hidden lg:block"><GiroBrand /></span>
          </Link>
          <span aria-hidden="true" className="hidden h-5 w-px bg-giro-separator lg:block" />
          <span className="truncate text-sm text-giro-muted">
            Administração<span className="hidden lg:inline"> · 8º Batalhão Bombeiro Militar</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/guarita"
            className="hidden h-9 items-center gap-2 rounded-full bg-giro-default px-3.5 text-[13px] font-medium hover:bg-giro-default-hover focus-visible:outline-2 focus-visible:outline-giro-accent md:inline-flex"
          >
            <Shield className="size-4" />
            Guarita
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger aria-label="Menu do usuário" className="flex items-center gap-2.5 rounded-full text-left focus-visible:outline-2 focus-visible:outline-giro-accent">
              <UserAvatar label={userLabel} image={userImage} />
              <span className="hidden max-w-48 flex-col lg:flex">
                <span className="truncate text-[13px] font-semibold">{userLabel}</span>
                <span className="text-xs text-giro-muted">Administração</span>
              </span>
              <ChevronDown className="hidden size-4 text-giro-muted lg:block" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="giro-ui min-w-52">
              {userLabel && <DropdownMenuLabel>{userLabel}</DropdownMenuLabel>}
              <DropdownMenuItem asChild><Link to="/guarita"><Shield />Guarita</Link></DropdownMenuItem>
              <DropdownMenuItem asChild><Link to="/checklist"><IconChecklist className="size-[18px]" />Checklist da viatura</Link></DropdownMenuItem>
              <DropdownMenuItem asChild><Link to="/guarita/relatorio"><FileText />Relatório do plantão</Link></DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={onSignOut}><IconSair className="size-[18px]" />Sair</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <nav aria-label="Administração" className="mx-auto max-w-[1440px] overflow-x-auto px-4 pb-2.5 [scrollbar-width:none] lg:px-10 [&::-webkit-scrollbar]:hidden">
        <ul className="flex w-max gap-1">
          {NAVIGATION.map((item) => {
            const active = isActive(pathname, item.path);
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex h-9 items-center rounded-full px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-giro-accent",
                    active ? "bg-giro-fg text-white" : "text-giro-muted hover:bg-giro-default hover:text-giro-fg",
                  )}
                >
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
