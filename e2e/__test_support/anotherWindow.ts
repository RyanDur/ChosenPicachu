import type {Locator, Page} from '@playwright/test';

type Told = {
  readonly widths: 'sized' | 'dealt';
  readonly numbers: 'market' | 'set-1' | 'set-2' | 'set-3';
  readonly columns: string;
};

export const anotherWindow = (page: Page) => ({
  tells: async (frame: Locator, chose: Told): Promise<void> => {
    const title = await frame.getAttribute('title');
    const [other] = await Promise.all([page.waitForEvent('popup'), page.evaluate(() => {
      window.open('');
    })]);
    await other.evaluate(async ({title, chose}) => {
      const opener: Window = window.opener;
      const framed = Array.from({length: opener.frames.length}, (_, at) => opener.frames[at])
        .filter(child => child.frameElement?.getAttribute('title') === title);
      if (framed.length !== 1) throw new Error(`no one frame titled ${title}`);
      await Promise.all(framed.map(child => new Promise<void>(heard => {
        child.addEventListener('message', ({source}) => {
          if (source === window) heard();
        });
        child.postMessage({type: 'readerChose', chose}, '*');
      })));
    }, {title, chose});
  }
});
