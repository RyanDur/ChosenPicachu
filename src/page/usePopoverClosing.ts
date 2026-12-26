import {ToggleEvent, useEffect, useEffectEvent, useState} from 'react';
import {maybe, not} from '@ryandur/sand';
import {phoneLayout} from './phoneLayout';
import {usePage} from './usePage';

type Closing = {readonly pastAPhone?: boolean; readonly leavesBehind?: () => void};

type HearsTheToggle = (event: ToggleEvent<HTMLElement>) => void;

type Popover = {readonly element: HTMLElement; readonly is: 'open' | 'leaving'};

const noLayoutHeard = (): void => undefined;

// Back and Forward through history leave a popover open, and CSS can't close one when its query stops matching;
// a close request, Escape or Android's back gesture, closes a popover without moving history.
// The popover hides once what it leaves behind is drawn: hiding moves the focus, and a field's blur would send it
export const usePopoverClosing = ({pastAPhone = false, leavesBehind}: Closing = {}): HearsTheToggle => {
  const page = usePage();
  const [popover, becomes] = useState<Popover>();
  const startsLeaving = useEffectEvent((element: HTMLElement): void => {
    maybe(leavesBehind).map(left => left());
    becomes({element, is: 'leaving'});
  });
  const open = maybe(popover).mBind(({element, is}) => maybe(is === 'open' ? element : undefined)).orElse(undefined);
  useEffect(() => maybe(open).map(element => {
    const close = (): void => startsLeaving(element);
    const layout = phoneLayout(page);
    page.addEventListener('popstate', close);
    const stopsHearingTheLayout = pastAPhone ? layout.changes(() => {
      if (not(layout.isOn())) close();
    }) : noLayoutHeard;
    return (): void => {
      page.removeEventListener('popstate', close);
      stopsHearingTheLayout();
    };
  }).orElse(undefined), [open, page, pastAPhone]);
  useEffect(() => {
    maybe(popover).map(({element, is}) => {
      if (is === 'leaving') element.hidePopover();
    });
  }, [popover]);
  return ({newState, currentTarget}) => becomes(newState === 'open' ? {element: currentTarget, is: 'open'} : undefined);
};
