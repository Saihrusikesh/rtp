import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import multer from "multer";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import path from "path";
import fs from "fs";

// Setup multer for file uploads
const upload = multer({ 
  dest: 'uploads/',
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

// Ensure uploads directory exists
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Authentication
  await setupAuth(app);
  registerAuthRoutes(app);

  // Protected Routes
  app.get(api.records.list.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const records = await storage.getSleepRecordsByUserId(userId);
    res.json(records);
  });

  app.get(api.records.get.path, isAuthenticated, async (req, res) => {
    const record = await storage.getSleepRecord(Number(req.params.id));
    if (!record) {
      return res.status(404).json({ message: 'Record not found' });
    }
    
    // Check ownership (simple check)
    // In a real app, strict middleware is better, but this works for MVP
    const userId = (req.user as any).claims.sub;
    if (record.userId !== userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const stages = await storage.getSleepStages(record.id);
    res.json({ ...record, stages });
  });

  app.post(api.records.upload.path, isAuthenticated, upload.single('file'), async (req: any, res) => {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    try {
      const userId = req.user.claims.sub;
      const record = await storage.createSleepRecord({
        userId,
        filename: req.file.originalname,
        status: 'pending',
        originalFilePath: req.file.path,
        metadata: {
          duration: 0,
          sampleRate: 100, // Default assumption
          startDate: new Date().toISOString()
        }
      });
      
      res.status(201).json(record);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Upload failed' });
    }
  });

  app.post(api.records.classify.path, isAuthenticated, async (req, res) => {
    const id = Number(req.params.id);
    const record = await storage.getSleepRecord(id);
    
    if (!record) {
      return res.status(404).json({ message: 'Record not found' });
    }

    // Update status to processing
    await storage.updateSleepRecordStatus(id, 'processing');

    // Simulate ML processing (async)
    // In a real app, this would be a job queue
    setTimeout(async () => {
      try {
        // Generate mock sleep stages
        const stages = [];
        const durationSeconds = 8 * 60 * 60; // 8 hours
        const epochDuration = 30;
        const totalEpochs = durationSeconds / epochDuration;
        
        let currentStage = "Wake";
        const stageTypes = ["Wake", "N1", "N2", "N3", "REM"];
        
        for (let i = 0; i < totalEpochs; i++) {
          // Simple Markov-like transition simulation
          if (Math.random() < 0.1) {
             currentStage = stageTypes[Math.floor(Math.random() * stageTypes.length)];
          }
          
          stages.push({
            recordId: id,
            epochIndex: i,
            startTime: i * epochDuration,
            stage: currentStage,
            confidence: 0.8 + Math.random() * 0.2
          });
        }
        
        // Clear existing stages and insert new ones
        await storage.deleteSleepStages(id);
        await storage.createSleepStages(stages);
        
        // Update record status
        await storage.updateSleepRecordStatus(id, 'completed', {
          ...record.metadata,
          duration: durationSeconds
        });
        
      } catch (err) {
        console.error("Processing failed", err);
        await storage.updateSleepRecordStatus(id, 'failed');
      }
    }, 2000); // Simulate 2s processing time

    res.json({ message: 'Classification started', status: 'processing' });
  });

  app.delete(api.records.delete.path, isAuthenticated, async (req, res) => {
    const id = Number(req.params.id);
    await storage.deleteSleepRecord(id);
    res.status(204).send();
  });
  
  // Seed function not strictly needed as users create their own data
  // But we could create a demo record for new users if we wanted

  return httpServer;
}
