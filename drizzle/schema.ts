import { int, json, longtext, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Segments table: Almacena los 8 segmentos de audiencia para Mindful30
 */
export const segments = mysqlTable("segments", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 64 }).notNull().unique(),
  name: varchar("name", { length: 128 }).notNull(),
  description: text("description"),
  painPoints: json("painPoints"),
  valueProposition: text("valueProposition"),
  keyMessages: json("keyMessages"),
  targetChannels: json("targetChannels"),
  psychologyBasis: text("psychologyBasis"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Segment = typeof segments.$inferSelect;
export type InsertSegment = typeof segments.$inferInsert;

/**
 * Generations table: Almacena todos los contenidos generados por los agentes
 */
export const generations = mysqlTable("generations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  segmentId: int("segmentId").notNull(),
  parentId: int("parentId"), // Para hilos de refinamiento
  tone: varchar("tone", { length: 32 }).default("professional").notNull(),
  agentType: mysqlEnum("agentType", [
    "strategy",
    "content_social",
    "email",
    "prospecting",
    "image",
    "video_script",
    "comment_reply"
  ]).notNull(),
  generationType: varchar("generationType", { length: 64 }).notNull(),
  title: varchar("title", { length: 256 }).notNull(),
  content: longtext("content"),
  metadata: json("metadata"),
  imageUrl: varchar("imageUrl", { length: 512 }),
  s3Key: varchar("s3Key", { length: 512 }), // Para almacenamiento persistente
  status: mysqlEnum("status", ["draft", "completed", "exported"]).default("completed").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Generation = typeof generations.$inferSelect;
export type InsertGeneration = typeof generations.$inferInsert;

/**
 * Generation exports table: Rastrea las exportaciones realizadas
 */
export const generationExports = mysqlTable("generation_exports", {
  id: int("id").autoincrement().primaryKey(),
  generationId: int("generationId").notNull(),
  exportFormat: mysqlEnum("exportFormat", ["txt", "json", "pdf"]).notNull(),
  exportedAt: timestamp("exportedAt").defaultNow().notNull(),
});

export type GenerationExport = typeof generationExports.$inferSelect;
export type InsertGenerationExport = typeof generationExports.$inferInsert;

/**
 * Notifications log table: Historial de notificaciones al propietario
 */
export const notificationsLog = mysqlTable("notifications_log", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 256 }).notNull(),
  content: text("content"),
  type: mysqlEnum("type", [
    "strategy_complete",
    "email_sequence_complete",
    "content_batch_complete",
    "prospecting_list_complete",
  ]).notNull(),
  sentAt: timestamp("sentAt").defaultNow().notNull(),
  readAt: timestamp("readAt"),
});

export type NotificationLog = typeof notificationsLog.$inferSelect;
export type InsertNotificationLog = typeof notificationsLog.$inferInsert;