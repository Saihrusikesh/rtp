import { pgTable, text, serial, integer, boolean, timestamp, jsonb, doublePrecision } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";

export * from "./models/auth";

// === TABLE DEFINITIONS ===

export const sleepRecords = pgTable("sleep_records", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(), // Foreign key to auth.users.id (varchar)
  filename: text("filename").notNull(),
  uploadDate: timestamp("upload_date").defaultNow(),
  status: text("status", { enum: ["pending", "processing", "completed", "failed"] }).default("pending").notNull(),
  metadata: jsonb("metadata").$type<{
    duration?: number;
    sampleRate?: number;
    channelCount?: number;
    startDate?: string;
  }>(),
  originalFilePath: text("original_file_path"),
});

export const sleepStages = pgTable("sleep_stages", {
  id: serial("id").primaryKey(),
  recordId: integer("record_id").notNull().references(() => sleepRecords.id, { onDelete: 'cascade' }),
  epochIndex: integer("epoch_index").notNull(),
  startTime: doublePrecision("start_time").notNull(), // Seconds from start
  stage: text("stage", { enum: ["Wake", "N1", "N2", "N3", "REM"] }).notNull(),
  confidence: doublePrecision("confidence").default(0),
});

// === RELATIONS ===
export const sleepRecordsRelations = relations(sleepRecords, ({ many }) => ({
  stages: many(sleepStages),
}));

export const sleepStagesRelations = relations(sleepStages, ({ one }) => ({
  record: one(sleepRecords, {
    fields: [sleepStages.recordId],
    references: [sleepRecords.id],
  }),
}));

// === BASE SCHEMAS ===
export const insertSleepRecordSchema = createInsertSchema(sleepRecords).omit({ id: true, uploadDate: true });
export const insertSleepStageSchema = createInsertSchema(sleepStages).omit({ id: true });

// === EXPLICIT API CONTRACT TYPES ===

export type SleepRecord = typeof sleepRecords.$inferSelect;
export type InsertSleepRecord = z.infer<typeof insertSleepRecordSchema>;
export type SleepStage = typeof sleepStages.$inferSelect;

export type CreateSleepRecordRequest = InsertSleepRecord;

export type SleepRecordResponse = SleepRecord & {
  stages?: SleepStage[];
};

export type SleepStageResponse = SleepStage;

export interface FileUploadResponse {
  id: number;
  filename: string;
  status: string;
}

export const SLEEP_STAGES = ["Wake", "N1", "N2", "N3", "REM"] as const;
