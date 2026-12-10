import type {Locator} from '@playwright/test';

// Firefox's This Frame > Reload Frame reloads a frame's document from its context menu, which Playwright cannot open,
// so the frame's own window reloads it the same way
export const frameReload = (frame: Locator) => ({
  reload: (): Promise<void> => frame.evaluate(element => {
    if (element instanceof HTMLIFrameElement) element.contentWindow?.location.reload();
  })
});
