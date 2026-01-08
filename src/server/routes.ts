import { Express, Request, Response } from 'express';
import { addToQueue, getQueue, isRunning, clearQueue } from './queue';
import { loadHistory, clearHistory as clearHistoryFile } from './history';
import { TweetJob } from '../types/tweet';
import { runScheduler } from './schedulerRunner';
import { attachBrowser, isLoggedIn } from './browser';
import { uploadMiddleware } from './upload';


export function registerRoutes(app: Express) {

  // -------------------------------
  // Login status
  // -------------------------------
  app.get('/api/login-status', async (_req: Request, res: Response) => {
    try {
      await attachBrowser();
      const loggedIn = await isLoggedIn();
      res.json({ loggedIn });
    } catch {
      res.json({ loggedIn: false });
    }
  });

  // -------------------------------
  // Queue tweets
  // -------------------------------
  app.post('/api/queue', async (req: Request, res: Response) => {
    try {
      await attachBrowser();

      const loggedIn = await isLoggedIn();
      if (!loggedIn) {
        return res.status(403).json({
          error: 'Not logged in. Please login in your browser first.'
        });
      }

      if (isRunning()) {
        return res.status(409).json({ error: 'Automation already running' });
      }

      const { tweets, windowHours } = req.body;

      if (!Array.isArray(tweets)) {
        return res.status(400).json({ error: 'Invalid tweets payload' });
      }

      const hours = Number(windowHours);
      if (!hours || hours < 1 || hours > 12) {
        return res.status(400).json({ error: 'Invalid scheduling window' });
      }

      const jobs = addToQueue(
        tweets.map((t: any) => ({
          caption: t.caption,
          mediaType: t.mediaType,
          mediaPath: t.fileName || undefined
        }))
      );

      res.json({
        success: true,
        queued: jobs.map(j => ({ id: j.id, status: j.status }))
      });

      runScheduler(hours).catch(console.error);

    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // -------------------------------
  // Status
  // -------------------------------
  app.get('/api/status', (_req: Request, res: Response) => {
    const queue = getQueue();
    res.json({
      running: isRunning(),
      jobs: queue.map((job: TweetJob) => ({
        id: job.id,
        caption: job.caption,
        status: job.status
      }))
    });
  });

  // -------------------------------
  // History
  // -------------------------------
  app.get('/api/history', (_req: Request, res: Response) => {
    res.json(loadHistory());
  });

  app.delete('/api/history', (_req: Request, res: Response) => {
    clearHistoryFile();
    clearQueue();
    res.json({ success: true });
  });

  // -------------------------------
  // Media upload
  // -------------------------------
  app.post(
    '/api/upload',
    uploadMiddleware.single('file'),
    (req: Request, res: Response) => {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      res.json({
        filePath: req.file.path
      });
    }
  );
}



