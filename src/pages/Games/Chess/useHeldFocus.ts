import {FocusEvent, useState} from 'react';
import {usePage} from '@page/pageWindow';

export type HeldFocus = {
  readonly held: boolean;
  readonly holds: () => void;
  readonly watched: {readonly onFocus: () => void; readonly onBlur: (event: FocusEvent<HTMLElement>) => void};
};

export const useHeldFocus = (): HeldFocus => {
  const page = usePage();
  const [held, setHeld] = useState(false);
  const holds = (): void => setHeld(true);
  return {held, holds, watched: {
    onFocus: holds,
    // a tab the reader leaves blurs what holds focus, and still holds it for when they are back
    onBlur: ({target}) => setHeld(page.document.activeElement === target)
  }};
};
