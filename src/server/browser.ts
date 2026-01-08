import { chromium, Browser, BrowserContext, Page } from 'playwright-core';

let browser: Browser | null = null;
let context: BrowserContext | null = null;
let page: Page | null = null;

// --------------------------------------------------
// Attach to already-running Chrome (CDP)
// --------------------------------------------------
export async function attachBrowser(): Promise<Page> {
  if (page) return page;

  browser = await chromium.connectOverCDP('http://127.0.0.1:9222');

  const contexts = browser.contexts();
  if (contexts.length === 0) {
    throw new Error('No browser contexts found. Is Chrome running with CDP?');
  }

  context = contexts[0];

  const pages = context.pages();

  // ✅ Prefer Junglee Home tab
  page =
    pages.find(p =>
      p.url().startsWith('https://X.com/home')
    ) ??
    pages.find(p =>
      p.url().includes('X.com')
    ) ??
    await context.newPage();

  // Ensure correct page
  if (!page.url().includes('/home')) {
    await page.goto('https://X.com/home', {
      waitUntil: 'domcontentloaded'
    });
  }

  return page;
}

// --------------------------------------------------
// Get current page
// --------------------------------------------------
export function getPage(): Page | null {
  return page;
}

// --------------------------------------------------
// Login detection (NAVBAR-BASED, FINAL)
// --------------------------------------------------
export async function isLoggedIn(): Promise<boolean> {
  if (!page) return false;

  try {
    await page.waitForLoadState('domcontentloaded');

    // 🔑 Logged-in navbar Home tab
    const homeTab = await page.$(
      'a[data-testid="AppTabBar_Home_Link"]'
    );

    return !!homeTab;
  } catch {
    return false;
  }
}
