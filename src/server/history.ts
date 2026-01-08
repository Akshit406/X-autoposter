import fs from 'fs';
import path from 'path';
import { TweetJob } from '../types/tweet';

// --------------------------------------------------
// Storage Path
// --------------------------------------------------
const STORAGE_DIR = path.join(__dirname, '../../storage');
const HISTORY_FILE = path.join(STORAGE_DIR, 'history.json');

// --------------------------------------------------
// Ensure storage exists
// --------------------------------------------------
function ensureStorage(): void {
  if (!fs.existsSync(STORAGE_DIR)) {
    fs.mkdirSync(STORAGE_DIR, { recursive: true });
  }

  if (!fs.existsSync(HISTORY_FILE)) {
    fs.writeFileSync(HISTORY_FILE, JSON.stringify([]));
  }
}

// --------------------------------------------------
// Read history from disk
// --------------------------------------------------
export function loadHistory(): TweetJob[] {
  ensureStorage();

  try {
    const raw = fs.readFileSync(HISTORY_FILE, 'utf-8');
    return JSON.parse(raw) as TweetJob[];
  } catch {
    return [];
  }
}

// --------------------------------------------------
// Append successful tweet to history
// --------------------------------------------------
export function saveToHistory(job: TweetJob): void {
  if (job.status !== 'success') return;

  const history = loadHistory();
  history.push(job);

  fs.writeFileSync(HISTORY_FILE, JSON.stringify(history, null, 2));
}

// --------------------------------------------------
// Clear history
// --------------------------------------------------
export function clearHistory(): void {
  ensureStorage();
  fs.writeFileSync(HISTORY_FILE, JSON.stringify([], null, 2));
}
