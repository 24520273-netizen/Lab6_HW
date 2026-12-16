$ErrorActionPreference = 'Stop'
$projectPath = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $projectPath
@'
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const results = { capturedAt: new Date().toISOString(), method: 'Installed Playwright (MCP unavailable)', baseURL: 'http://127.0.0.1:4173', screenshots: [], checks: {} };
const save = () => fs.writeFileSync('evidence/browser-results.json', JSON.stringify(results, null, 2));
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const feedOf = page => page.getByRole('region', { name: 'Social Evidence Feed' });
const privacyMasks = page => [page.locator('strong'), page.locator('.story-image, .evidence-image')];
async function shot(locator, name, page, extra = {}) {
  await locator.screenshot({ path: `evidence/${name}`, mask: privacyMasks(page), maskColor: '#cbd5e1', ...extra });
  results.screenshots.push(name);
  save();
}
(async () => {
  let browser;
  let mongoose;
  const releases = [];
  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();
    const counts = { warnings: 0, errors: 0, pageErrors: 0 };
    page.on('console', message => {
      if (message.type() === 'warning') counts.warnings++;
      if (message.type() === 'error') counts.errors++;
    });
    page.on('pageerror', () => counts.pageErrors++);
    const postsResponse = page.waitForResponse(r => new URL(r.url()).pathname === '/api/v2/posts' && r.request().method() === 'GET');
    const navigation = await page.goto(results.baseURL, { waitUntil: 'domcontentloaded' });
    const response = await postsResponse;
    const posts = await response.json();
    await feedOf(page).getByRole('article').first().waitFor();
    await pause(5000);
    const auth = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Authentication', exact: true }) });
    results.checks.authentication = {
      loginVisible: await page.getByRole('button', { name: 'Login', exact: true }).isVisible(),
      signOutVisible: await page.getByRole('button', { name: 'Sign out', exact: true }).isVisible(),
      mockMode: await page.getByText('Mock authentication mode').isVisible(),
      result: 'BLOCKED: fresh browser is signed out; manual Firebase sign-in is required. No credentials were entered.'
    };
    await shot(auth, '02_authentication_signed_out.png', page);
    results.checks.feed = { httpStatus: response.status(), apiPosts: posts.length, renderedPosts: await feedOf(page).getByRole('article').count(), allImagesLoaded: await page.locator('img').evaluateAll(images => images.every(image => image.complete && image.naturalWidth > 0)) };
    await shot(feedOf(page), '03_evidence_feed.png', page);
    const stories = page.getByRole('region', { name: 'Incident Stories Carousel' });
    const beforeStory = await stories.locator('.story-counter').innerText();
    await stories.getByRole('button', { name: 'Next Story' }).click();
    const afterStory = await stories.locator('.story-counter').innerText();
    results.checks.carousel = { before: beforeStory, afterNext: afterStory };
    await shot(stories, '04_incident_stories.png', page);
    await stories.getByRole('button', { name: 'Previous Story' }).click();
    const card = feedOf(page).getByRole('article').first();
    const verify = card.getByRole('button', { name: /^Verify Evidence:/ });
    const beforeToggle = await verify.getAttribute('aria-pressed');
    await verify.click();
    const afterToggle = await verify.getAttribute('aria-pressed');
    await card.getByText('Marked for review (local only).').waitFor();
    await shot(card, '05_verify_evidence.png', page);
    await verify.click();
    results.checks.verify = { before: beforeToggle, afterClick: afterToggle, afterSecondClick: await verify.getAttribute('aria-pressed'), scope: 'Local review toggle; no server verification claim' };
    await page.reload({ waitUntil: 'domcontentloaded' });
    await feedOf(page).getByRole('article').first().waitFor();
    await page.keyboard.press('Tab');
    results.checks.keyboard = { firstTab: await page.evaluate(() => ({ tag: document.activeElement.tagName, type: document.activeElement.type, focusVisible: document.activeElement.matches(':focus-visible'), outline: getComputedStyle(document.activeElement).outline })) };
    await shot(auth, '13_keyboard_focus.png', page);
    const tabOrder = ['email'];
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press('Tab');
      tabOrder.push(await page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.type || document.activeElement.tagName));
    }
    results.checks.keyboard.tabOrder = tabOrder;
    await page.keyboard.press('Enter');
    results.checks.keyboard.storyAfterEnter = await stories.locator('.story-counter').innerText();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    results.checks.keyboard.verifyAfterSpace = await feedOf(page).getByRole('article').first().getByRole('button').getAttribute('aria-pressed');
    results.checks.mobile = [];
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 844 });
      await page.evaluate(() => scrollTo(0, 0));
      const dimensions = await page.evaluate(() => ({ viewport: innerWidth, documentWidth: document.documentElement.scrollWidth, bodyWidth: document.body.scrollWidth }));
      results.checks.mobile.push({ ...dimensions, horizontalOverflow: dimensions.documentWidth > width || dimensions.bodyWidth > width, scope: 'Signed-out layout with three real posts; authenticated upload form not covered' });
      await shot(page, `09_mobile_${width}px.png`, page, { fullPage: true });
    }
    await page.setViewportSize({ width: 1280, height: 900 });
    results.checks.productionConsole = { ...counts, documentStatus: navigation.status(), observation: 'Production preview, initial load plus carousel/verify/keyboard/mobile interactions', scope: 'Signed-out real-service page; does not cover authenticated mutations' };
    save();
    console.log('Captured real feed, carousel, verify interaction, mobile layouts and keyboard focus.');

    const configModule = await import(pathToFileURL(path.resolve('dist/server/config.js')).href);
    const config = configModule.loadConfig();
    mongoose = (await import('mongoose')).default;
    await mongoose.connect(config.MONGODB_URI, { serverSelectionTimeoutMS: 5000, autoIndex: false, autoCreate: false });
    const { PostModel } = await import(pathToFileURL(path.resolve('dist/server/post.js')).href);
    const stored = await PostModel.find({ _id: { $in: posts.map(post => post._id) } }).lean().exec();
    results.checks.mongoPersistence = { mode: 'Read-only query using existing server configuration; autoIndex and autoCreate disabled', apiPosts: posts.length, matchingDatabaseDocuments: stored.length, metadataMatches: posts.every(post => stored.some(record => String(record._id) === post._id && record.authorUid === post.authorUid && record.caption === post.caption && record.mediaUrl === post.mediaUrl)) };
    await mongoose.disconnect();
    mongoose = null;
    save();
    console.log('Compared real API posts with MongoDB using read-only queries.');

    // Send only synthetic nonpersonal data over the real Pusher service. Initial GET
    // responses are held, unchanged, so the visible arrival cannot come from GET.
    // No real post metadata is transmitted. No MongoDB write or authenticated
    // publication is claimed by this controlled transport probe.
    const receivers = [];
    for (let i = 0; i < 2; i++) {
      const receiverContext = await browser.newContext({ viewport: { width: 1000, height: 900 } });
      const receiver = await receiverContext.newPage();
      let release;
      const gate = new Promise(resolve => { release = resolve; });
      releases.push(release);
      const state = { session: i === 0 ? 'A' : 'B', getRequests: 0, documentRequests: 0, initialGetHeld: false, subscribed: false, receivedPostDelta: false };
      receiver.on('request', request => {
        if (new URL(request.url()).pathname === '/api/v2/posts' && request.method() === 'GET') state.getRequests++;
        if (request.isNavigationRequest() && request.frame() === receiver.mainFrame()) state.documentRequests++;
      });
      receiver.on('websocket', socket => socket.on('framereceived', frame => {
        try {
          const event = JSON.parse(String(frame.payload));
          if (event.channel === 'evidence-feed' && event.event === 'pusher_internal:subscription_succeeded') state.subscribed = true;
          if (event.channel === 'evidence-feed' && event.event === 'post-created') state.receivedPostDelta = true;
        } catch { /* Non-JSON websocket frames are not evidence. */ }
      }));
      await receiver.route('**/api/v2/posts', async route => {
        const upstream = await route.fetch();
        state.initialGetHeld = true;
        await gate;
        await route.fulfill({ response: upstream });
      });
      await receiver.goto(results.baseURL, { waitUntil: 'domcontentloaded' });
      await receiver.getByRole('heading', { name: 'Social Evidence Feed', exact: true }).waitFor();
      receivers.push({ page: receiver, state, release });
    }
    const deadline = Date.now() + 20000;
    while (!receivers.every(receiver => receiver.state.subscribed && receiver.state.initialGetHeld) && Date.now() < deadline) await pause(100);
    if (!receivers.every(receiver => receiver.state.subscribed && receiver.state.initialGetHeld)) throw new Error('Pusher subscriptions were not ready');
    for (const receiver of receivers) receiver.state.beforePosts = await feedOf(receiver.page).getByRole('article').count();
    const { createPusherPublisher } = await import(pathToFileURL(path.resolve('dist/server/realtime.js')).href);
    const publish = createPusherPublisher(config);
    if (!publish) throw new Error('Pusher configuration unavailable');
    const probeTime = new Date();
    await publish({
      _id: `verification-probe-${Date.now()}`,
      authorUid: 'synthetic-verification-probe',
      mediaUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRuoAAAAASUVORK5CYII=',
      caption: 'Controlled live Pusher probe: synthetic event, no MongoDB write.',
      createdAt: probeTime,
      updatedAt: probeTime
    });
    for (const receiver of receivers) {
      await feedOf(receiver.page).getByRole('article').first().waitFor({ timeout: 20000 });
      receiver.state.afterLiveDeltaPosts = await feedOf(receiver.page).getByRole('article').count();
      receiver.state.arrivedBeforeGetReleased = receiver.state.initialGetHeld;
      await shot(feedOf(receiver.page), `08_pusher_realtime_session_${receiver.state.session.toLowerCase()}.png`, receiver.page);
    }
    results.checks.pusher = { scope: 'Controlled synthetic nonpersonal event via actual backend publisher and real Pusher; two independent browser contexts, original real GET responses delayed unchanged. No real post metadata transmitted. No database write. Does not verify authenticated publish-to-persist-to-broadcast flow.', sessions: receivers.map(receiver => receiver.state) };
    for (const receiver of receivers) receiver.release();
    await pause(1000);
    for (const receiver of receivers) receiver.state.afterOriginalGetReleasedPosts = await feedOf(receiver.page).getByRole('article').count();
    save();
    console.log('Synthetic real-Pusher probe arrived in two sessions before held GET responses; no refresh.');

    const report = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await report.goto(pathToFileURL(path.resolve('evidence/lighthouse.report.html')).href, { waitUntil: 'load' });
    await pause(1000);
    await report.screenshot({ path: 'evidence/10_lighthouse_accessibility.png' });
    results.screenshots.push('10_lighthouse_accessibility.png');
    await report.goto(pathToFileURL(path.resolve('evidence/playwright-report/index.html')).href, { waitUntil: 'load' });
    await pause(1000);
    await report.screenshot({ path: 'evidence/12_playwright_e2e.png' });
    results.screenshots.push('12_playwright_e2e.png');
    save();
  } catch (error) {
    // Do not serialize service errors, connection strings, tokens, or keys.
    results.failure = 'Browser evidence collection stopped. Review the completed checks; service error details withheld.';
    save();
    console.error(results.failure);
    process.exitCode = 1;
  } finally {
    for (const release of releases) release();
    if (mongoose) await mongoose.disconnect();
    if (browser) await browser.close();
  }
})();
'@ | node
exit $LASTEXITCODE
