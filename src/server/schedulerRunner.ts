import { generateSchedule, sleep } from './scheduler';
import {
  getQueue,
  getNextPending,
  updateStatus,
  finishQueue
} from './queue';
import { saveToHistory } from './history';
import { postTextTweet } from './poster';
import { isLoggedIn } from './browser';

// --------------------------------------------------
// 🔧 TEST MODE FLAG
// --------------------------------------------------
// true  → post first tweet after 5 seconds (testing)
// false → use real randomized scheduler
const TEST_MODE = true;

// --------------------------------------------------
// Run scheduler
// --------------------------------------------------
export async function runScheduler(
  windowHours: number
): Promise<void> {

  const queue = getQueue();

  if (queue.length === 0) {
    finishQueue();
    return;
  }

  // --------------------------------------------------
  // 🧪 TEST MODE: immediate execution
  // --------------------------------------------------
  if (TEST_MODE) {
  console.log('🧪 TEST MODE: posting all tweets with 5s gap');

  while (true) {
    const job = getNextPending();
    if (!job) break;

    await sleep(5000);

    const loggedIn = await isLoggedIn();
    if (!loggedIn) {
      console.error('User logged out. Stopping automation.');
      break;
    }

    try {
      await postTextTweet(job);
      updateStatus(job.id, 'success');
      saveToHistory({ ...job, status: 'success' });
      console.log(`✅ Tweet ${job.id} posted`);
    } catch (err) {
      console.error(`❌ Tweet ${job.id} failed`, err);
      updateStatus(job.id, 'failed');
    }
  }

  finishQueue();
  return;
}


  // --------------------------------------------------
  // 🟢 REAL MODE: randomized scheduling
  // --------------------------------------------------
  const schedule = generateSchedule(queue.length, windowHours);

  for (const slot of schedule) {
    const now = Date.now();
    const waitTime = slot.runAt - now;

    if (waitTime > 0) {
      await sleep(waitTime);
    }

    // Safety: stop if user logs out mid-run
    const loggedIn = await isLoggedIn();
    if (!loggedIn) {
      console.error('User logged out. Stopping automation.');
      break;
    }

    const job = getNextPending();
    if (!job) break;

    try {
      await postTextTweet(job);

      updateStatus(job.id, 'success');

      saveToHistory({
        ...job,
        status: 'success'
      });

      console.log(`✅ Tweet ${job.id} posted successfully`);

    } catch (err) {
      console.error(`❌ Failed to post tweet ${job.id}`, err);
      updateStatus(job.id, 'failed');
    }
  }

  finishQueue();
}
