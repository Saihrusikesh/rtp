import { db } from "./db";
import {
  sleepRecords,
  sleepStages,
  type SleepRecord,
  type SleepStage,
  type InsertSleepRecord,
  type InsertSleepStage,
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Sleep Records
  createSleepRecord(record: InsertSleepRecord): Promise<SleepRecord>;
  getSleepRecord(id: number): Promise<SleepRecord | undefined>;
  getSleepRecordsByUserId(userId: string): Promise<SleepRecord[]>;
  updateSleepRecordStatus(id: number, status: string, metadata?: any): Promise<SleepRecord>;
  deleteSleepRecord(id: number): Promise<void>;

  // Sleep Stages
  createSleepStages(stages: InsertSleepStage[]): Promise<SleepStage[]>;
  getSleepStages(recordId: number): Promise<SleepStage[]>;
  deleteSleepStages(recordId: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async createSleepRecord(record: InsertSleepRecord): Promise<SleepRecord> {
    const [newRecord] = await db.insert(sleepRecords).values(record).returning();
    return newRecord;
  }

  async getSleepRecord(id: number): Promise<SleepRecord | undefined> {
    const [record] = await db.select().from(sleepRecords).where(eq(sleepRecords.id, id));
    return record;
  }

  async getSleepRecordsByUserId(userId: string): Promise<SleepRecord[]> {
    return await db
      .select()
      .from(sleepRecords)
      .where(eq(sleepRecords.userId, userId))
      .orderBy(desc(sleepRecords.uploadDate));
  }

  async updateSleepRecordStatus(id: number, status: string, metadata?: any): Promise<SleepRecord> {
    const [updated] = await db
      .update(sleepRecords)
      .set({ 
        status: status as any, 
        ...(metadata ? { metadata } : {}) 
      })
      .where(eq(sleepRecords.id, id))
      .returning();
    return updated;
  }

  async deleteSleepRecord(id: number): Promise<void> {
    await db.delete(sleepRecords).where(eq(sleepRecords.id, id));
  }

  async createSleepStages(stages: InsertSleepStage[]): Promise<SleepStage[]> {
    if (stages.length === 0) return [];
    return await db.insert(sleepStages).values(stages).returning();
  }

  async getSleepStages(recordId: number): Promise<SleepStage[]> {
    return await db
      .select()
      .from(sleepStages)
      .where(eq(sleepStages.recordId, recordId))
      .orderBy(sleepStages.startTime);
  }

  async deleteSleepStages(recordId: number): Promise<void> {
    await db.delete(sleepStages).where(eq(sleepStages.recordId, recordId));
  }
}

export const storage = new DatabaseStorage();
