import {RefCallback, ToggleEvent, useCallback, useEffect, useEffectEvent, useReducer} from 'react';
import {maybe, not} from '@ryandur/sand';
import {phoneLayout, usePage} from '../pageWindow';
import {popoverStanding} from './popoverStanding';
import {popovers} from './popovers';

type ClosingOptions = {readonly closesPastPhone?: boolean; readonly leavesBehind?: () => void};

type PopoverClosing = {
  readonly onBeforeToggle: (event: ToggleEvent<HTMLElement>) => void;
  readonly ref: RefCallback<HTMLElement>;
  readonly isLeaving: boolean;
};

const noLayoutHeard = (): void => undefined;

// Back and Forward through history leave a popover open, and CSS can't close one when its query stops matching;
// a close request, Escape or Android's back gesture, closes a popover without moving history.
// Hiding gives the focus back to the popover's invoker only from inside it, so what it leaves behind is drawn after
export const usePopoverClosing = ({closesPastPhone = false, leavesBehind}: ClosingOptions = {}): PopoverClosing => {
  const page = usePage();
  const [popover, dispatch] = useReducer(popoverStanding.reduce, popoverStanding.initial);
  const leftBehind = useEffectEvent((): void => {
    maybe(leavesBehind).map(left => left());
  });
  const open = popoverStanding.elementOpen(popover).orElse(undefined);
  useEffect(() => maybe(open).map(element => {
    const close = (): void => dispatch(popoverStanding.sentAway({element}));
    const layout = phoneLayout(page);
    page.addEventListener('popstate', close);
    const stopsHearingLayout = closesPastPhone ? layout.changes(() => {
      if (not(layout.isOn())) close();
    }) : noLayoutHeard;
    return (): void => {
      page.removeEventListener('popstate', close);
      stopsHearingLayout();
    };
  }).orElse(() => undefined), [open, page, closesPastPhone]);
  useEffect(() => {
    popoverStanding.elementFoundOpen(popover).map(element => dispatch(closesPastPhone && not(phoneLayout(page).isOn())
      ? popoverStanding.sentAway({element})
      : popoverStanding.opened({element})));
  }, [popover, page, closesPastPhone]);
  useEffect(() => {
    popoverStanding.elementLeaving(popover).map(element => {
      element.hidePopover();
      leftBehind();
      dispatch(popoverStanding.closed());
    });
  }, [popover]);
  // a popover opened before hydration fired its toggle before React could hear it, and the view may have left a phone's
  // width while no one listened
  const ref = useCallback((element: HTMLElement | null): void => {
    maybe(element).map(drawn => {
      if (popovers.isOpen(drawn)) dispatch(popoverStanding.found({element: drawn}));
    });
  }, []);
  return {
    // React hands a popover's toggle to every popover around it too
    onBeforeToggle: ({newState, target, currentTarget, defaultPrevented}) => {
      if (target !== currentTarget || defaultPrevented) return;
      dispatch(newState === 'open' ? popoverStanding.opened({element: currentTarget}) : popoverStanding.closed());
    },
    ref,
    isLeaving: popoverStanding.isLeaving(popover)
  };
};
