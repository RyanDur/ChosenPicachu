import {Maybe} from '@ryandur/sand';

// the browser blurs a focused node when it is moved in the DOM
export const keepingFocus = (focused: Maybe<Element>, moving: () => void): void => {
  moving();
  focused.map(element => {
    if (element instanceof HTMLElement && element.ownerDocument.activeElement !== element) {
      element.focus();
    }
  });
};
