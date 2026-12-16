$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
@'
const { chromium } = require('playwright');
const fs = require('node:fs');
(async () => {
 const browser = await chromium.launch({headless:true});
 let release;
 try {
  const page = await browser.newPage({viewport:{width:1280,height:900}});
  const gate = new Promise(resolve => {release = resolve;});
  let signingIntercepted = false;
  let mutationRequestsReachedService = 0;
  page.on('request', request => {
   if (request.method() === 'POST' && new URL(request.url()).pathname === '/api/v2/posts') mutationRequestsReachedService++;
  });
  await page.route('**/api/v2/media/sign', async route => {
   signingIntercepted = true;
   await gate;
   await route.fulfill({status:503,json:{error:'Controlled verification failure'}});
  });
  await page.goto('http://127.0.0.1:5173/',{waitUntil:'domcontentloaded'});
  await page.getByText('Mock authentication mode',{exact:true}).waitFor();
  const feed = page.getByRole('region',{name:'Social Evidence Feed'});
  await feed.getByRole('article').first().waitFor();
  const before = await feed.getByRole('article').count();
  await page.getByLabel('Image',{exact:true}).setInputFiles({name:'controlled-fixture.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRuoAAAAASUVORK5CYII=','base64')});
  const caption = 'Controlled mock-auth rollback verification: no service write';
  await page.getByLabel('Caption',{exact:true}).fill(caption);
  await page.getByRole('button',{name:'Publish',exact:true}).click();
  await feed.getByText('Publishing...',{exact:true}).waitFor();
  const pending = await feed.getByRole('article').count();
  const pendingCard = feed.getByRole('article').filter({hasText:caption});
  await pendingCard.screenshot({path:'evidence/07_optimistic_pending_mocked.png',mask:[page.locator('strong')],maskColor:'#cbd5e1'});
  release();
  await page.getByRole('alert').filter({hasText:'Signing request failed'}).waitFor();
  const after = await feed.getByRole('article').count();
  const create = page.locator('section').filter({has:page.getByRole('heading',{name:'Create a post',exact:true})});
  await create.screenshot({path:'evidence/07_optimistic_rollback_mocked.png'});
  const result = {
   capturedAt:new Date().toISOString(),mode:'Existing development-only mock auth; intercepted signing response held then failed with HTTP 503. No live Firebase or Cloudinary verification.',
   beforePosts:before,pendingPosts:pending,afterRollbackPosts:after,
   pendingCardRemoved:await pendingCard.count() === 0,
   originalFeedPreserved:before === after,
   signingIntercepted,postCreationRequests:mutationRequestsReachedService,
   uploadProgress:'Indeterminate while signing is held; not actual Cloudinary binary upload progress.',
   screenshots:['07_optimistic_pending_mocked.png','07_optimistic_rollback_mocked.png']
  };
  fs.writeFileSync('evidence/optimistic-results.json',JSON.stringify(result,null,2));
  console.log(JSON.stringify(result,null,2));
 } finally {if(release) release();await browser.close();}
})().catch(()=>{console.error('Controlled optimistic capture failed; details withheld.');process.exitCode=1;});
'@ | node
exit $LASTEXITCODE
