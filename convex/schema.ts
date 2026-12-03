import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

// The schema is normally optional, but Convex Auth
// requires indexes defined on `authTables`.
// The schema provides more precise TypeScript types.
export default defineSchema({
  ...authTables,

  // Fleet Management Tables
  vehicleTypes: defineTable({
    name: v.string(),
    description: v.string(),
    maintenanceRules: v.object({
      kmInterval: v.optional(v.number()),
      timeInterval: v.optional(v.number()),
    }),
  }).index("by_name", ["name"]),

  vehicles: defineTable({
    plate: v.string(),
    brand: v.string(),
    model: v.string(),
    year: v.number(),
    chassisNumber: v.string(),
    renavam: v.string(),
    operationalPrefix: v.string(),
    typeId: v.id("vehicleTypes"),
    nextMaintenanceKm: v.optional(v.number()),
    ownershipType: v.union(
      v.literal("propria"),
      v.literal("locada")
    ),
    serviceType: v.union(
      v.literal("operational"),
      v.literal("backup")
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_plate", ["plate"])
    .index("by_chassis", ["chassisNumber"])
    .index("by_renavam", ["renavam"])
    .index("by_prefix", ["operationalPrefix"])
    .index("by_type", ["typeId"]),

  personnel: defineTable({
    rank: v.string(),
    rg: v.number(),
    name: v.string(),
    active: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_rg", ["rg"])
    .index("by_name", ["name"]),

  vehicleMovementHistory: defineTable({
    movementId: v.id("vehicleMovements"),
    action: v.union(v.literal("edicao"), v.literal("exclusao")),
    userId: v.id("users"),
    at: v.number(),
    vehicleLabel: v.string(),
    changes: v.array(
      v.object({
        field: v.string(),
        before: v.optional(v.union(v.string(), v.number())),
        after: v.optional(v.union(v.string(), v.number())),
      })
    ),
  })
    .index("by_movement", ["movementId", "at"])
    .index("by_date", ["at"]),

  vehicleMovements: defineTable({
    vehicleId: v.id("vehicles"),
    personnelId: v.id("personnel"),
    destination: v.string(),
    destinationType: v.optional(
      v.union(
        v.literal("ocorrencia"),
        v.literal("qrf"),
        v.literal("ceman"),
        v.literal("cal"),
        v.literal("outro")
      )
    ),
    departureKm: v.number(),
    departureTime: v.number(),
    arrivalKm: v.optional(v.number()),
    arrivalTime: v.optional(v.number()),
    status: v.union(v.literal("em_transito"), v.literal("concluido")),
    notes: v.optional(v.string()),
    registeredByDeparture: v.optional(v.id("users")),
    registeredByArrival: v.optional(v.id("users")),
    editCount: v.optional(v.number()),
    lastEditedAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_vehicle", ["vehicleId"])
    .index("by_status", ["status"])
    .index("by_vehicle_and_status", ["vehicleId", "status"])
    .index("by_date", ["departureTime"]),

  vehicleReadings: defineTable({
    vehicleId: v.id("vehicles"),
    kmReading: v.number(),
    readingDate: v.number(),
    recordedBy: v.optional(v.string()),
    notes: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_vehicle", ["vehicleId"])
    .index("by_vehicle_and_date", ["vehicleId", "readingDate"])
    .index("by_date", ["readingDate"]),

  maintenanceRecords: defineTable({
    vehicleId: v.id("vehicles"),
    type: v.union(v.literal("preventive"), v.literal("corrective")),
    status: v.union(
      v.literal("awaiting_ceman"),
      v.literal("in_progress"),
      v.literal("completed"),
      v.literal("cancelled")
    ),
    seiProcessNumber: v.optional(v.string()),
    sentDate: v.optional(v.number()),
    returnDate: v.optional(v.number()),
    location: v.optional(v.string()),
    kmAtMaintenance: v.number(),
    description: v.string(),
    notes: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_vehicle", ["vehicleId"])
    .index("by_status", ["status"])
    .index("by_sent_date", ["sentDate"])
    .index("by_vehicle_and_status", ["vehicleId", "status"]),

  vehicleIssues: defineTable({
    vehicleId: v.id("vehicles"),
    title: v.string(),
    description: v.string(),
    severity: v.union(
      v.literal("low"),
      v.literal("medium"),
      v.literal("high"),
      v.literal("critical")
    ),
    status: v.union(
      v.literal("open"),
      v.literal("in_progress"),
      v.literal("resolved"),
      v.literal("closed")
    ),
    reportedDate: v.number(),
    resolvedDate: v.optional(v.number()),
    maintenanceRecordId: v.optional(v.id("maintenanceRecords")),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_vehicle", ["vehicleId"])
    .index("by_status", ["status"])
    .index("by_vehicle_and_status", ["vehicleId", "status"]),

  // Legacy table - can be removed later
  numbers: defineTable({
    value: v.number(),
  }),

  // Vehicle Checklists Module
  operationalFunctions: defineTable({
    name: v.string(), // Nome da função operacional (ex: ASA-AREA, UR-8°BBM EXTRA)
    description: v.optional(v.string()),
    active: v.boolean(),
    currentVehicleId: v.optional(v.id("vehicles")), // Viatura física vinculada à função neste turno
    createdAt: v.number(),
  }).index("by_name", ["name"]),

  vehicleChecklistTemplates: defineTable({
    operationalFunctionId: v.optional(v.id("operationalFunctions")), // checklist agora é vinculado à função operacional
    vehicleId: v.optional(v.any()), // campo legado temporário para migração
    role: v.union(v.literal("motorista"), v.literal("comandante")),
    content: v.string(), // Texto rico em formato HTML gerado pelo Tiptap
    updatedAt: v.number(),
    updatedBy: v.id("users"), // Usuário administrativo que editou
  }).index("by_function_and_role", ["operationalFunctionId", "role"]),

  vehicleChecklistSubmissions: defineTable({
    operationalFunctionId: v.optional(v.id("operationalFunctions")), // Função operacional preenchida
    vehicleId: v.id("vehicles"), // Viatura física vinculada no momento da submissão
    userId: v.id("users"), // ID do usuário logado que efetuou a submissão
    role: v.union(v.literal("motorista"), v.literal("comandante")),
    hasAlterations: v.boolean(), // true = Com Alterações, false = Sem Alterações
    createdAt: v.number(), // Data/Hora da submissão
    // Controle administrativo de processos SEI (preenchido posteriormente pelo Admin)
    seiProcessNumber: v.optional(v.string()),
    seiStatus: v.optional(
      v.union(
        v.literal("pending"), // Aguardando abertura/registro do processo
        v.literal("in_progress"), // Processo SEI em andamento na SGP
        v.literal("resolved"), // Resolvido/Concluído
        v.literal("no_action_needed") // Sem necessidade de providências
      )
    ),
    adminNotes: v.optional(v.string()), // Notas internas da SGP
  })
    .index("by_vehicle_and_date", ["vehicleId", "createdAt"])
    .index("by_function_and_date", ["operationalFunctionId", "createdAt"])
    .index("by_date", ["createdAt"])
    .index("by_has_alterations", ["hasAlterations"]),

});
