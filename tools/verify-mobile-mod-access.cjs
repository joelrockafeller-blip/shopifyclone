const assert = require('node:assert/strict');
const {launch, BASE} = require('./browser.cjs');
(async () => {
  const browser = await launch();
  try {
    const page = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    await page.addInitScript(() => localStorage.setItem('shopify-clone-mod-v1',JSON.stringify({pos:{x:1300,y:700},open:false})));
    await page.goto(BASE);
    await page.locator('#mobileMenu').tap();
    await page.locator('.mm-gear').tap();
    assert.equal(await page.locator('#phoneMenu').isVisible(),false);
    const contained = () => page.locator('.mod-card').evaluate(el => {
      const r=el.getBoundingClientRect();
      return !el.hidden && r.left>=0 && r.top>=0 && r.right<=innerWidth+1 && r.bottom<=innerHeight+1;
    });
    assert.ok(await contained(),'saved desktop position must fit the phone');
    await page.setViewportSize({width:844,height:390});
    await page.waitForTimeout(100);
    assert.ok(await contained(),'rotation must keep the card reachable');
    const cancelled = await page.locator('[data-mod="close"]').evaluate(el => {
      const tap=()=>el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,cancelable:true,touches:[]}));
      tap(); return !tap();
    });
    assert.equal(cancelled,false,'rapid control taps must not be cancelled by no-zoom handler');
    console.log('PASS: touch menu entry, desktop position recovery, rotation, rapid control taps');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exit(1);});
