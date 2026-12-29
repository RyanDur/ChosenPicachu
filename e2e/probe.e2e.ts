import {test} from './__test_support/journey';
import {hydration, scrolling, siteFrame, wheel} from './__test_support';

for (const fault of ['none', 'router', 'out', 'early']) for (const stays of [false, true]) for (let time = 0; time < 6; time++)
  test(`nowhere ${fault} ${stays} ${time}`, {tag: ['@firefox', '@webkit']}, async ({page, browserName}) => {
    const at = `games/?fault=${fault}`;
    await page.setViewportSize({width: 390, height: 500});
    const script = hydration(page);
    await script.holdBack(at);
    await page.goto(at);
    await wheel.documentDown(page, 600);
    const where = stays ? await scrolling.whereTheReaderStaysAMoment(page) : await scrolling.documentY(page);
    await page.reload();
    await page.waitForTimeout(500);
    const restored = await scrolling.documentY(page);
    await script.release();
    await siteFrame(page).hydrated();
    const ends = await scrolling.documentAtRest(page);
    console.log(`PROBE ${browserName} | ${fault} | ${stays ? 'stays' : 'at-once'} | from ${where} | restored ${restored} | ends ${ends}`);
  });
