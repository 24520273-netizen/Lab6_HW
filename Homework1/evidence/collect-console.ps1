$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
@'
const { chromium } = require('playwright');
const fs = require('node:fs');
(async () => {
 let browser;
 try {
  browser = await chromium.launch({headless:true,args:['--remote-debugging-port=9333','--remote-debugging-address=127.0.0.1']});
  const page = await browser.newPage({viewport:{width:1280,height:650}});
  const counts = {warnings:0,errors:0,pageErrors:0};
  const issues=[];
  const session=await page.context().newCDPSession(page);
  session.on('Audits.issueAdded',event=>issues.push({code:event.issue.code,genericErrorType:event.issue.details.genericIssueDetails?.errorType,cookieWarningReasons:event.issue.details.cookieIssueDetails?.cookieWarningReasons,cookieExclusionReasons:event.issue.details.cookieIssueDetails?.cookieExclusionReasons}));
  await session.send('Audits.enable');
  page.on('console',message=>{if(message.type()==='warning')counts.warnings++;if(message.type()==='error')counts.errors++;});
  page.on('pageerror',()=>counts.pageErrors++);
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
  await page.getByRole('region',{name:'Social Evidence Feed'}).getByRole('article').first().waitFor();
  const target=(await session.send('Target.getTargetInfo')).targetInfo.targetId;
  const devtools=await browser.newPage({viewport:{width:1280,height:900}});
  await devtools.goto(`http://127.0.0.1:9333/devtools/inspector.html?ws=127.0.0.1:9333/devtools/page/${target}&panel=console`,{waitUntil:'domcontentloaded'});
  await devtools.waitForTimeout(5000);
  const consoleTab=devtools.getByRole('tab',{name:'Console',exact:true});
  const hasConsole=await consoleTab.isVisible();
  if(hasConsole)await consoleTab.click();
  const result={capturedAt:new Date().toISOString(),target:'http://127.0.0.1:4173/',method:'Actual local Chromium DevTools Console; no console clearing or message filtering',scope:'Signed-out production page only',counts,issues,devtoolsTitle:await devtools.title(),devtoolsHasConsole:hasConsole};
  fs.writeFileSync('evidence/console-results.json',JSON.stringify(result,null,2));
  if(result.devtoolsHasConsole&&counts.warnings===0&&counts.errors===0&&counts.pageErrors===0)await devtools.screenshot({path:'evidence/11_production_console.png'});
  console.log(JSON.stringify(result,null,2));
 }finally{if(browser)await browser.close();}
})().catch(()=>{console.error('Actual DevTools capture failed; service error details withheld.');process.exitCode=1;});
'@ | node
exit $LASTEXITCODE
