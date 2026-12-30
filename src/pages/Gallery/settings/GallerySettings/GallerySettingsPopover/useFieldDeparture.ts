import {FocusEvent} from 'react';
import {not} from '@ryandur/sand';
import {usePageFocus} from '@page';
import {useSettingsExit} from './useSettingsExit';

type FieldDeparture = (send: (field: HTMLInputElement) => void) => (event: FocusEvent<HTMLInputElement>) => void;

// A browser blurs the focused field when the whole window loses focus, as when a phone reader switches apps, and when
// the settings hide on Back or past a phone, which give the focus back to their button
export const useFieldDeparture = (): FieldDeparture => {
  const pageHasFocus = usePageFocus();
  const leaving = useSettingsExit();
  return send => event => {
    if (pageHasFocus() && not(leaving)) send(event.currentTarget);
  };
};
