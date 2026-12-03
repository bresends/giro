import { useState } from "react";
import { initials } from "@/lib/giro";
import { cn } from "@/lib/utils";

/** Avatar de 32px: foto do Google ou, sem foto (ou se não carregar), as iniciais. */
export function UserAvatar({ label, image, className }: { label: string | null; image?: string | null; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (image && !failed) {
    return (
      <img
        src={image}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="size-8 shrink-0 rounded-full object-cover"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-giro-default text-xs font-bold text-giro-fg", className)}
    >
      {initials(label)}
    </span>
  );
}
