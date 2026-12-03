import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError } from "convex/values";
import type { QueryCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";

const COLLECTIVE_EMAILS = new Set(["servicodedia8bbm@gmail.com"]);

export function isCollectiveEmail(email: string | null | undefined): boolean {
  return email != null && COLLECTIVE_EMAILS.has(email.trim().toLowerCase());
}

export function collectiveAccountMessage(email: string): string {
  return `O e-mail ${email} é de uso coletivo e não pode ser utilizado na plataforma GIRO. Favor entrar com outro e-mail.`;
}

export async function getIndividualUserId(ctx: QueryCtx): Promise<Id<"users"> | null> {
  const userId = await getAuthUserId(ctx);
  if (userId === null) return null;
  const user = await ctx.db.get("users", userId);
  if (user && isCollectiveEmail(user.email)) {
    throw new ConvexError(collectiveAccountMessage(user.email!));
  }
  return userId;
}
