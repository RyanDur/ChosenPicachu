import {
  CSSProperties, HTMLAttributes, RefCallback, useCallback, useId, useLayoutEffect, useReducer, useState
} from 'react';
import {maybe} from '@ryandur/sand';
import {unions} from '@components/unions';
import {usePopoverClosing} from '@page/popoverClosing';
import {approach} from './approach';

type OpenerProps = Required<Pick<HTMLAttributes<HTMLElement>,
  'onPointerEnter' | 'onPointerLeave' | 'onFocus' | 'onBlur' | 'onClick'>> & {readonly style: CSSProperties};

type PopoverProps = Required<Pick<HTMLAttributes<HTMLElement>, 'id' | 'popover' | 'onBeforeToggle' | 'onToggle'>>
  & {readonly style: CSSProperties; readonly ref: RefCallback<HTMLElement>};

type ApproachPopover = {readonly opener: OpenerProps; readonly shown: PopoverProps};

type Cleanup = (() => void) | undefined;

const millisecondsTheMouseRests = 120;

export const useApproachPopover = (): ApproachPopover => {
  const anchor = `--approached-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`;
  const [popover, setPopover] = useState<HTMLElement | null>(null);
  const [approached, dispatch] = useReducer(approach.reduce, approach.initial);
  const {onBeforeToggle, ref: foundOpen} = usePopoverClosing();
  const keepPopover = useCallback((element: HTMLElement | null): void => {
    foundOpen(element);
    setPopover(element);
  }, [foundOpen]);
  useLayoutEffect(() => {
    if (popover) {
      return unions.caseOf(approached, {
        away: (): Cleanup => undefined,
        mouseResting: (): Cleanup => {
          const intent = setTimeout(() => popover.togglePopover(true), millisecondsTheMouseRests);
          return () => clearTimeout(intent);
        },
        focusedOrPressed: (): Cleanup => {
          popover.togglePopover(true);
          return undefined;
        }
      });
    }
  }, [popover, approached]);
  const anchoredTogether = {'--approach-anchor': anchor};
  const hide = (): void => {
    maybe(popover).map(shown => shown.togglePopover(false));
  };
  const showAtOnce = (): void => dispatch(approach.focusOrPressArrived());
  return {
    opener: {
      style: anchoredTogether,
      onPointerEnter: ({pointerType}) => {
        if (pointerType === 'mouse') dispatch(approach.mouseEntered());
      },
      onPointerLeave: ({pointerType}) => {
        if (pointerType !== 'mouse') return;
        dispatch(approach.mouseLeft());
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
      onToggle: () => dispatch(approach.popoverToggled())
    }
  };
};
