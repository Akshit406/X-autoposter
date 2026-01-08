import { TweetJob } from '../types/tweet';
import crypto from 'crypto';

// --------------------------------------------------
// Internal Queue State
// --------------------------------------------------
let queue: TweetJob[] = [];
let running = false;

const MAX_TWEETS = 100;

// --------------------------------------------------
// Helpers
// --------------------------------------------------
function generateId(): string {
  return crypto.randomBytes(8).toString('hex');
}

// --------------------------------------------------
// Queue API
// --------------------------------------------------

/**
 * Add tweets to queue
 */
export function addToQueue(
  tweets: Omit<TweetJob, 'id' | 'status' | 'createdAt'>[]
): TweetJob[] {
  if (tweets.length === 0) {
    throw new Error('No tweets provided');
  }

  if (tweets.length > MAX_TWEETS) {
    throw new Error(`Maximum ${MAX_TWEETS} tweets allowed`);
  }

  if (running) {
    throw new Error('Automation already running');
  }

  queue = tweets.map((tweet) => ({
    id: generateId(),
    caption: tweet.caption,
    mediaType: tweet.mediaType,
    mediaPath: tweet.mediaPath,
    status: 'pending',
    createdAt: Date.now()
  }));

  running = true;

  return queue;
}

/**
 * Get full queue
 */
export function getQueue(): TweetJob[] {
  return queue;
}

/**
 * Update tweet status
 */
export function updateStatus(
  id: string,
  status: 'success' | 'failed',
  resultUrl?: string
): void {
  const job = queue.find((t) => t.id === id);
  if (!job) return;

  job.status = status;
  if (resultUrl) {
    job.resultUrl = resultUrl;
  }
}

/**
 * Mark automation finished
 */
export function finishQueue(): void {
  running = false;
}

/**
 * Clear queue completely
 */
export function clearQueue(): void {
  queue = [];
  running = false;
}

/**
 * Is automation running?
 */
export function isRunning(): boolean {
  return running;
}


/**
 * Get next pending job
 */
export function getNextPending(): TweetJob | undefined {
  return queue.find(job => job.status === 'pending');
}

