import {CSSProperties, HTMLAttributes, RefCallback, useCallback, useEffect, useId, useState} from 'react';
import {maybe} from '@ryandur/sand';
import {usePopoverClosing} from '@page/popoverClosing';

type Opener = Required<Pick<HTMLAttributes<HTMLElement>,
  'onPointerEnter' | 'onPointerLeave' | 'onFocus' | 'onBlur' | 'onClick'>> & {readonly style: CSSProperties};

type Shown = Required<Pick<HTMLAttributes<HTMLElement>, 'id' | 'popover' | 'onBeforeToggle' | 'onToggle'>>
  & {readonly style: CSSProperties; readonly ref: RefCallback<HTMLElement>};

type ShownOnApproach = {readonly opener: Opener; readonly shown: Shown};

const millisecondsTheMouseRests = 120;

export const useShownOnApproach = (): ShownOnApproach => {
  const anchor = `--approached-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`;
  const [popover, setPopover] = useState<HTMLElement | null>(null);
  const [isPointedAt, setIsPointedAt] = useState(false);
  const {onBeforeToggle, ref: foundOpen} = usePopoverClosing();
  const keepPopover = useCallback((element: HTMLElement | null): void => {
    foundOpen(element);
    setPopover(element);
  }, [foundOpen]);
  useEffect(() => {
    if (popover && isPointedAt) {
      const intent = setTimeout(() => popover.togglePopover(true), millisecondsTheMouseRests);
      return () => clearTimeout(intent);
    }
  }, [popover, isPointedAt]);
  const anchoredTogether = {'--approach-anchor': anchor};
  const hide = (): void => {
    maybe(popover).map(shown => shown.togglePopover(false));
  };
  const showAtOnce = (): void => {
    setIsPointedAt(false);
    maybe(popover).map(shown => shown.togglePopover(true));
  };
  return {
    opener: {
      style: anchoredTogether,
      onPointerEnter: ({pointerType}) => {
        if (pointerType === 'mouse') setIsPointedAt(true);
      },
      onPointerLeave: ({pointerType}) => {
        if (pointerType !== 'mouse') return;
        setIsPointedAt(false);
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
      onToggle: () => setIsPointedAt(false)
    }
  };
};
