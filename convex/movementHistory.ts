import { ConvexError, v } from "convex/values";
import { query, type MutationCtx, type QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { getIndividualUserId } from "./collectiveAccounts";

export const DELETE_WINDOW_MS = 10 * 60 * 1000;

export const TRACKED_FIELDS = [
  "vehicleId",
  "personnelId",
  "destination",
  "destinationType",
  "departureKm",
  "departureTime",
  "arrivalKm",
  "arrivalTime",
  "notes",
] as const;

type TrackedField = (typeof TRACKED_FIELDS)[number];
type LoggedValue = string | number | undefined;
type Change = { field: TrackedField; before?: string | number; after?: string | number };

export async function requireIndividualUserId(ctx: QueryCtx): Promise<Id<"users">> {
  const userId = await getIndividualUserId(ctx);
  if (userId === null) throw new ConvexError("Faça login para continuar.");
  return userId;
}

async function vehicleLabel(ctx: QueryCtx, vehicleId: Id<"vehicles">) {
  const vehicle = await ctx.db.get("vehicles", vehicleId);
  return vehicle ? `${vehicle.operationalPrefix} · ${vehicle.plate}` : "Viatura removida";
}

async function personnelLabel(ctx: QueryCtx, personnelId: Id<"personnel">) {
  const person = await ctx.db.get("personnel", personnelId);
  return person ? `${person.rank} ${person.name} · RG ${person.rg}` : "Militar removido";
}

// Ids viram rótulos legíveis no momento da alteração, para o histórico continuar fazendo sentido
// mesmo que a viatura ou o militar sejam renomeados ou excluídos depois.
async function readableValue(
  ctx: QueryCtx,
  field: TrackedField,
  value: Doc<"vehicleMovements">[TrackedField],
): Promise<LoggedValue> {
  if (value === undefined) return undefined;
  if (field === "vehicleId") return await vehicleLabel(ctx, value as Id<"vehicles">);
  if (field === "personnelId") return await personnelLabel(ctx, value as Id<"personnel">);
  return value;
}

export async function diffMovement(
  ctx: QueryCtx,
  before: Doc<"vehicleMovements">,
  patch: Partial<Pick<Doc<"vehicleMovements">, TrackedField>>,
): Promise<Change[]> {
  const changes: Change[] = [];
  for (const field of TRACKED_FIELDS) {
    if (!(field in patch) || patch[field] === undefined) continue;
    if (patch[field] === before[field]) continue;
    changes.push({
      field,
      before: await readableValue(ctx, field, before[field]),
      after: await readableValue(ctx, field, patch[field]),
    });
  }
  return changes;
}

export async function snapshotMovement(ctx: QueryCtx, movement: Doc<"vehicleMovements">): Promise<Change[]> {
  const changes: Change[] = [];
  for (const field of TRACKED_FIELDS) {
    if (movement[field] === undefined) continue;
    changes.push({ field, before: await readableValue(ctx, field, movement[field]) });
  }
  return changes;
}

export async function recordMovementHistory(
  ctx: MutationCtx,
  entry: {
    movement: Doc<"vehicleMovements">;
    action: "edicao" | "exclusao";
    userId: Id<"users">;
    changes: Change[];
  },
) {
  await ctx.db.insert("vehicleMovementHistory", {
    movementId: entry.movement._id,
    action: entry.action,
    userId: entry.userId,
    at: Date.now(),
    vehicleLabel: await vehicleLabel(ctx, entry.movement.vehicleId),
    changes: entry.changes,
  });
}

export const list = query({
  args: { movementId: v.optional(v.id("vehicleMovements")) },
  handler: async (ctx, { movementId }) => {
    await requireIndividualUserId(ctx);
    const entries = movementId
      ? await ctx.db
          .query("vehicleMovementHistory")
          .withIndex("by_movement", (q) => q.eq("movementId", movementId))
          .order("desc")
          .collect()
      : await ctx.db.query("vehicleMovementHistory").withIndex("by_date").order("desc").take(200);

    return await Promise.all(
      entries.map(async (entry) => {
        const user = await ctx.db.get("users", entry.userId);
        return {
          _id: entry._id,
          movementId: entry.movementId,
          action: entry.action,
          at: entry.at,
          vehicleLabel: entry.vehicleLabel,
          changes: entry.changes,
          userName: user?.name ?? null,
          userEmail: user?.email ?? null,
        };
      }),
    );
  },
});
