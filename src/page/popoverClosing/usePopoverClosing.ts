import {RefCallback, ToggleEvent, useCallback, useEffect, useEffectEvent, useState} from 'react';
import {maybe, not} from '@ryandur/sand';
import {unions} from '@components/unions';
import {popovers} from '../popovers';
import {phoneLayout, usePage} from '../thePage';

type Closing = {readonly pastAPhone?: boolean; readonly leavesBehind?: () => void};

type ClosesWithHistory = {
  readonly onBeforeToggle: (event: ToggleEvent<HTMLElement>) => void;
  readonly ref: RefCallback<HTMLElement>;
  readonly isLeaving: boolean;
};

type Popover =
  | {readonly type: 'foundOpen'; readonly element: HTMLElement}
  | {readonly type: 'open'; readonly element: HTMLElement}
  | {readonly type: 'leaving'; readonly element: HTMLElement};

const noLayoutHeard = (): void => undefined;

// Back and Forward through history leave a popover open, and CSS can't close one when its query stops matching;
// a close request, Escape or Android's back gesture, closes a popover without moving history.
// Hiding gives the focus back to the popover's invoker only from inside it, so what it leaves behind is drawn after
export const usePopoverClosing = ({pastAPhone = false, leavesBehind}: Closing = {}): ClosesWithHistory => {
  const page = usePage();
  const [popover, becomes] = useState<Popover>();
  const startsLeaving = (element: HTMLElement): void => becomes({type: 'leaving', element});
  const leftBehind = useEffectEvent((): void => {
    maybe(leavesBehind).map(left => left());
  });
  const open = maybe(popover)
    .mBind(shown => unions.someCaseOf(shown, {open: ({element}): HTMLElement => element})).orElse(undefined);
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
    maybe(popover).mBind(shown => unions.someCaseOf(shown, {foundOpen: ({element}): HTMLElement => element}))
      .map(element => pastAPhone && not(phoneLayout(page).isOn())
        ? startsLeaving(element)
        : becomes({type: 'open', element}));
  }, [popover, page, pastAPhone]);
  useEffect(() => {
    maybe(popover).mBind(shown => unions.someCaseOf(shown, {leaving: ({element}): HTMLElement => element}))
      .map(element => {
        element.hidePopover();
        leftBehind();
        becomes(undefined);
      });
  }, [popover]);
  // a popover opened before hydration fired its toggle before React could hear it, and the view may have left a phone's
  // width while no one listened
  const ref = useCallback((element: HTMLElement | null): void => {
    maybe(element).map(drawn => {
      if (popovers.isOpen(drawn)) becomes({type: 'foundOpen', element: drawn});
    });
  }, []);
  return {
    // React hands a popover's toggle to every popover around it too
    onBeforeToggle: ({newState, target, currentTarget, defaultPrevented}) => {
      if (target !== currentTarget || defaultPrevented) return;
      becomes(newState === 'open' ? {type: 'open', element: currentTarget} : undefined);
    },
    ref,
    isLeaving: maybe(popover).mBind(shown => unions.someCaseOf(shown, {leaving: (): boolean => true})).orElse(false)
  };
};
