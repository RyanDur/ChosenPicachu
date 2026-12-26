import type {Locator} from '@playwright/test';

// Firefox's This Frame > Reload Frame reloads a frame's document from its context menu, which Playwright cannot open,
// so the frame's own window reloads it the same way
export const frameOf = (frame: Locator) => ({
  reload: (): Promise<void> => frame.evaluate(element => new Promise<void>((loaded, refused) => {
    if (!(element instanceof HTMLIFrameElement) || !element.contentWindow) {
      return refused(new Error(`${element.tagName} is not a frame with a window to reload`));
    }
    element.addEventListener('load', () => loaded(), {once: true});
    element.contentWindow.location.reload();
  })),
  // the frame shown before the reload looks the same as the new one shown, so only the new frame's own word tells them apart
  reloadUntilItHasThePagesChoices: (): Promise<void> =>
    frame.evaluate(element => new Promise<void>((applied, refused) => {
      const framed = element instanceof HTMLIFrameElement ? element.contentWindow : null;
      if (!framed) {
        return refused(new Error(`${element.tagName} is not a frame with a window to reload`));
      }
      const hearing = ({source, data}: MessageEvent) => {
        if (source === framed && data?.type === 'readerChoseApplied') {
          window.removeEventListener('message', hearing);
          applied();
        }
      };
      element.addEventListener('load', () => window.addEventListener('message', hearing), {once: true});
      framed.location.reload();
    }))
});
