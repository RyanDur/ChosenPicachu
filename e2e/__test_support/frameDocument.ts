import type {Locator} from '@playwright/test';
import {choicesAppliedMessage} from '../../src/pages/Demos/Tables/readerChoices/choicesAppliedMessage';
import {arrivalPatience} from './patience';

// Firefox's This Frame > Reload Frame reloads a frame's document from its context menu, which Playwright cannot open,
// so the frame's own window reloads it the same way
export const frameDocument = (frame: Locator) => ({
  reload: (): Promise<void> => frame.evaluate(element => new Promise<void>((loaded, refused) => {
    if (!(element instanceof HTMLIFrameElement) || !element.contentWindow) {
      return refused(new Error(`${element.tagName} is not a frame with a window to reload`));
    }
    element.addEventListener('load', () => loaded(), {once: true});
    element.contentWindow.location.reload();
  })),
  reloadUntilItHasThePagesChoices: async (): Promise<void> => {
    const givingUp = Promise.withResolvers<void>();
    const patience = setTimeout(() =>
      givingUp.reject(new Error('the reloaded frame never said it had the page’s choices')), arrivalPatience);
    const heard = frame.evaluate((element, appliedType) => new Promise<void>((applied, refused) => {
      const framed = element instanceof HTMLIFrameElement ? element.contentWindow : null;
      if (!framed) {
        return refused(new Error(`${element.tagName} is not a frame with a window to reload`));
      }
      const hearing = ({source, data}: MessageEvent) => {
        if (source === framed && data?.type === appliedType) {
          window.removeEventListener('message', hearing);
          applied();
        }
      };
      element.addEventListener('load', () => window.addEventListener('message', hearing), {once: true});
      framed.location.reload();
    }), choicesAppliedMessage.telling().type);
    await Promise.race([heard, givingUp.promise]).finally(() => clearTimeout(patience));
  }
});
