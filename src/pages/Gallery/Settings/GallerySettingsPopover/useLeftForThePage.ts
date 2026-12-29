import {FocusEvent, useContext} from 'react';
import {not} from '@ryandur/sand';
import {usePageFocus} from '@page';
import {SettingsAreLeaving} from './settingsAreLeaving';

type Sent = (send: (field: HTMLInputElement) => void) => (event: FocusEvent<HTMLInputElement>) => void;

// A browser blurs the focused field when the whole window loses focus, as when a phone reader switches apps, and when
// the settings hide on Back or past a phone, which give the focus back to their button
export const useLeftForThePage = (): Sent => {
  const pageHasFocus = usePageFocus();
  const leaving = useContext(SettingsAreLeaving);
  return send => event => {
    if (pageHasFocus() && not(leaving)) send(event.currentTarget);
  };
};
