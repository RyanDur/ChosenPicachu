import {onTestFinished} from 'vitest';
import {maybe} from '@ryandur/sand';
import {store} from '@components/store';

export type TabFocus = {
  readonly activeElement: () => Element | null;
  readonly losesReaderToAnotherWindow: () => void;
};

const focusEvents = ['focus', 'focusin', 'blur', 'focusout'];

const goesUnheard = (event: Event): void => event.stopImmediatePropagation();

const hearsNoFocusEvents = (): void => focusEvents.forEach(type => window.addEventListener(type, goesUnheard, true));

const hearsFocusEventsAgain = (): void =>
  focusEvents.forEach(type => window.removeEventListener(type, goesUnheard, true));

export const tabFocus = (): TabFocus => {
  const heldWhileAway = store<Element | null, Element | null>({slice: {initial: null, reduce: (_, next) => next}});

  return {
    activeElement: () => {
      const focused = window.document.activeElement;
      return focused === window.document.body
        ? maybe(heldWhileAway.state).mBind(held => maybe(held.isConnected ? held : undefined)).orElse(focused)
        : focused;
    },
    // a browser blurs what holds focus when the reader goes to another window, and its document still names it;
    // focus given while they are away moves with no event until they are back
    losesReaderToAnotherWindow: () => {
      const focused = window.document.activeElement;
      heldWhileAway.dispatch(focused);
      queueMicrotask(() => {
        if (focused instanceof HTMLElement) focused.blur();
        hearsNoFocusEvents();
      });
      onTestFinished(hearsFocusEventsAgain);
    }
  };
};
