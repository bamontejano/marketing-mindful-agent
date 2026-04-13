import { eq, desc, and } from "drizzle-orm";
import {
  segments,
  generations,
  generationExports,
  notificationsLog,
  type InsertGeneration,
  type InsertGenerationExport,
  type InsertNotificationLog,
} from "../drizzle/schema";
import { getDb } from "./db";

/**
 * Obtener todos los segmentos
 */
export async function getAllSegments() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(segments);
}

/**
 * Obtener un segmento por ID
 */
export async function getSegmentById(segmentId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select()
    .from(segments)
    .where(eq(segments.id, segmentId))
    .limit(1);
  return result[0] || null;
}

/**
 * Obtener un segmento por slug
 */
export async function getSegmentBySlug(slug: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select()
    .from(segments)
    .where(eq(segments.slug, slug))
    .limit(1);
  return result[0] || null;
}

/**
 * Crear una nueva generación
 */
export async function createGeneration(data: InsertGeneration) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(generations).values(data);
  return result;
}

/**
 * Obtener generaciones por usuario y segmento
 */
export async function getGenerationsByUserAndSegment(
  userId: number,
  segmentId: number
) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(generations)
    .where(
      and(eq(generations.userId, userId), eq(generations.segmentId, segmentId))
    )
    .orderBy(desc(generations.createdAt));
}

/**
 * Obtener todas las generaciones del usuario
 */
export async function getGenerationsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(generations)
    .where(eq(generations.userId, userId))
    .orderBy(desc(generations.createdAt));
}

/**
 * Obtener una generación por ID
 */
export async function getGenerationById(generationId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select()
    .from(generations)
    .where(eq(generations.id, generationId))
    .limit(1);
  return result[0] || null;
}

/**
 * Actualizar estado de una generación
 */
export async function updateGenerationStatus(
  generationId: number,
  status: "draft" | "completed" | "exported"
) {
  const db = await getDb();
  if (!db) return null;
  return db
    .update(generations)
    .set({ status, updatedAt: new Date() })
    .where(eq(generations.id, generationId));
}

/**
 * Registrar una exportación
 */
export async function recordExport(data: InsertGenerationExport) {
  const db = await getDb();
  if (!db) return null;
  return db.insert(generationExports).values(data);
}

/**
 * Crear una notificación para el propietario
 */
export async function createNotification(data: InsertNotificationLog) {
  const db = await getDb();
  if (!db) return null;
  return db.insert(notificationsLog).values(data);
}

/**
 * Obtener notificaciones del usuario
 */
export async function getNotificationsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(notificationsLog)
    .where(eq(notificationsLog.userId, userId))
    .orderBy(desc(notificationsLog.sentAt));
}

/**
 * Marcar notificación como leída
 */
export async function markNotificationAsRead(notificationId: number) {
  const db = await getDb();
  if (!db) return null;
  return db
    .update(notificationsLog)
    .set({ readAt: new Date() })
    .where(eq(notificationsLog.id, notificationId));
}

/**
 * Eliminar una generación
 */
export async function deleteGeneration(generationId: number) {
  const db = await getDb();
  if (!db) return null;
  return db
    .delete(generations)
    .where(eq(generations.id, generationId));
}
/**
 * Obtener la última estrategia generada para un segmento
 */
export async function getLatestStrategyForSegment(segmentId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select()
    .from(generations)
    .where(
      and(
        eq(generations.segmentId, segmentId),
        eq(generations.agentType, "strategy"),
        eq(generations.status, "completed")
      )
    )
    .orderBy(desc(generations.createdAt))
    .limit(1);
  return result[0] || null;
}
