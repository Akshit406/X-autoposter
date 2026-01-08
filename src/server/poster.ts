import { Page } from 'playwright-core';
import { TweetJob } from '../types/tweet';
import { getPage } from './browser';
import path from 'path';

// --------------------------------------------------
// Human-like random delay
// --------------------------------------------------
function randomDelay(min: number, max: number) {
  const ms = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(res => setTimeout(res, ms));
}

// --------------------------------------------------
// Post tweet (text + optional image)
// --------------------------------------------------
export async function postTextTweet(job: TweetJob): Promise<void> {
  const page: Page | null = getPage();
  if (!page) throw new Error('Browser not attached');

  console.log('📨 Posting job:', job);

  // Go to home
  await page.goto('https://X.com/home', {
    waitUntil: 'domcontentloaded'
  });

  await randomDelay(2000, 3000);

  // --------------------------------------------------
  // Focus editor
  // --------------------------------------------------
  const editor = await page.waitForSelector(
    'div[data-contents="true"]',
    { timeout: 15000 }
  );

  await editor.scrollIntoViewIfNeeded();
  await editor.click();
  await randomDelay(800, 1200);

  // --------------------------------------------------
  // Type caption
  // --------------------------------------------------
  await page.keyboard.type(job.caption, {
    delay: 70 + Math.floor(Math.random() * 50)
  });

  await randomDelay(1000, 1500);

  // --------------------------------------------------
  // IMAGE UPLOAD (FIXED & VERIFIED)
  // --------------------------------------------------
  if (job.mediaType === 'image' && job.mediaPath) {
    console.log('🖼 Uploading image:', job.mediaPath);

    const absolutePath = path.resolve(job.mediaPath);

    const fileInput = await page.waitForSelector(
      'input[data-testid="fileInput"]',
      { timeout: 10000 }
    );

    // Attach file
    await fileInput.setInputFiles(absolutePath);

    // 🔒 CRITICAL: wait until media is REALLY attached
    await page.waitForSelector(
      'button[aria-label="Remove media"]',
      { timeout: 20000 }
    );

    console.log('✅ Image preview attached');
  }

  // --------------------------------------------------
  // Click Post button (stable selector)
  // --------------------------------------------------
  const postButton = await page.waitForSelector(
    'button[data-testid="tweetButtonInline"]:not([disabled])',
    { timeout: 15000 }
  );

  await postButton.scrollIntoViewIfNeeded();
  await randomDelay(300, 600);
  await postButton.hover();
  await randomDelay(300, 600);
  await postButton.click();

  console.log('🚀 Post button clicked');

  // --------------------------------------------------
  // Post-submit delay
  // --------------------------------------------------
  await randomDelay(4000, 6000);
}
