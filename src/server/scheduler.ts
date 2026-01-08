// --------------------------------------------------
// Scheduler – Phase 4
// --------------------------------------------------

const MIN_GAP_MS = 10 * 60 * 1000; // 10 minutes
const MAX_WINDOW_HOURS = 12;

// --------------------------------------------------
// Types
// --------------------------------------------------
export interface ScheduleSlot {
  index: number;
  runAt: number; // timestamp (ms)
}

// --------------------------------------------------
// Generate randomized schedule
// --------------------------------------------------
export function generateSchedule(
  totalTweets: number,
  windowHours: number
): ScheduleSlot[] {

  if (totalTweets <= 0) {
    throw new Error('No tweets to schedule');
  }

  if (windowHours <= 0 || windowHours > MAX_WINDOW_HOURS) {
    throw new Error(`Window must be between 1 and ${MAX_WINDOW_HOURS} hours`);
  }

  const windowMs = windowHours * 60 * 60 * 1000;

  const requiredMinTime =
    (totalTweets - 1) * MIN_GAP_MS;

  if (requiredMinTime > windowMs) {
    throw new Error(
      'Not enough time window to respect minimum gap'
    );
  }

  const startTime = Date.now();
  const endTime = startTime + windowMs;

  const slots: number[] = [];

  // Generate random times inside window
  for (let i = 0; i < totalTweets; i++) {
    const randomOffset =
      Math.random() * (windowMs - requiredMinTime);

    slots.push(startTime + randomOffset);
  }

  // Sort times
  slots.sort((a, b) => a - b);

  // Enforce minimum gap
  for (let i = 1; i < slots.length; i++) {
    const diff = slots[i] - slots[i - 1];

    if (diff < MIN_GAP_MS) {
      slots[i] = slots[i - 1] + MIN_GAP_MS;
    }
  }

  // Clamp to window end if needed
  for (let i = 0; i < slots.length; i++) {
    if (slots[i] > endTime) {
      slots[i] = endTime;
    }
  }

  return slots.map((time, index) => ({
    index,
    runAt: time
  }));
}

// --------------------------------------------------
// Safe async sleep (used by executor later)
// --------------------------------------------------
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
