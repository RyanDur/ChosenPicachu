import {CSSProperties, HTMLAttributes, RefCallback, useCallback, useId, useLayoutEffect, useState} from 'react';
import {maybe} from '@ryandur/sand';
import {unions} from '@components/unions';
import {usePopoverClosing} from '@page/popoverClosing';

type Opener = Required<Pick<HTMLAttributes<HTMLElement>,
  'onPointerEnter' | 'onPointerLeave' | 'onFocus' | 'onBlur' | 'onClick'>> & {readonly style: CSSProperties};

type Shown = Required<Pick<HTMLAttributes<HTMLElement>, 'id' | 'popover' | 'onBeforeToggle' | 'onToggle'>>
  & {readonly style: CSSProperties; readonly ref: RefCallback<HTMLElement>};

type ShownOnApproach = {readonly opener: Opener; readonly shown: Shown};

type Approach = {readonly type: 'mouseResting'} | {readonly type: 'focusedOrPressed'};

type StopsShowing = (() => void) | undefined;

const millisecondsTheMouseRests = 120;

export const useShownOnApproach = (): ShownOnApproach => {
  const anchor = `--approached-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`;
  const [popover, setPopover] = useState<HTMLElement | null>(null);
  const [approach, setApproach] = useState<Approach>();
  const {onBeforeToggle, ref: foundOpen} = usePopoverClosing();
  const keepPopover = useCallback((element: HTMLElement | null): void => {
    foundOpen(element);
    setPopover(element);
  }, [foundOpen]);
  useLayoutEffect(() => {
    if (popover && approach) {
      return unions.caseOf(approach, {
        mouseResting: (): StopsShowing => {
          const intent = setTimeout(() => popover.togglePopover(true), millisecondsTheMouseRests);
          return () => clearTimeout(intent);
        },
        focusedOrPressed: (): StopsShowing => {
          popover.togglePopover(true);
          return undefined;
        }
      });
    }
  }, [popover, approach]);
  const anchoredTogether = {'--approach-anchor': anchor};
  const hide = (): void => {
    maybe(popover).map(shown => shown.togglePopover(false));
  };
  // a press outside an open auto popover closes it before the click is heard, so each approach is a new value
  const showAtOnce = (): void => setApproach({type: 'focusedOrPressed'});
  return {
    opener: {
      style: anchoredTogether,
      onPointerEnter: ({pointerType}) => {
        if (pointerType === 'mouse') setApproach({type: 'mouseResting'});
      },
      onPointerLeave: ({pointerType}) => {
        if (pointerType !== 'mouse') return;
        setApproach(undefined);
        hide();
      },
      onFocus: showAtOnce,
      onBlur: hide,
      onClick: showAtOnce
    },
    shown: {
      id: `shown${anchor}`,
      popover: 'auto',
      style: anchoredTogether,
      onBeforeToggle,
      ref: keepPopover,
      onToggle: () => setApproach(undefined)
    }
  };
};
