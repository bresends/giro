import { ReactNode } from "react";
import { useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { AdminTopBar } from "./AdminTopBar";
import { api } from "../../../convex/_generated/api";

export function Layout({ children }: { children: ReactNode }) {
  const { signOut } = useAuthActions();
  const viewer = useQuery(api.users.viewer);

  return (
    <div className="giro-ui min-h-screen bg-giro-bg font-giro text-giro-fg antialiased">
      <AdminTopBar
        userLabel={viewer?.name || viewer?.email || null}
        userImage={viewer?.image ?? null}
        onSignOut={() => void signOut()}
      />
      <main>{children}</main>
    </div>
  );
}
