import {CSSProperties, HTMLAttributes, RefCallback, useEffect, useId, useState} from 'react';
import {Maybe, maybe, not} from '@ryandur/sand';
import {usePopoverClosing} from '@page/popoverClosing';

type Opener = Required<Pick<HTMLAttributes<HTMLElement>,
  'onPointerEnter' | 'onPointerLeave' | 'onFocus' | 'onBlur' | 'onClick'>> & {readonly style: CSSProperties};

type ShownRightAfterItsOpener = Required<Pick<HTMLAttributes<HTMLElement>, 'id' | 'popover' | 'onBeforeToggle' | 'onToggle'>>
  & {readonly style: CSSProperties; readonly ref: RefCallback<HTMLElement>};

type ShownOnApproach = {readonly opener: Opener; readonly shown: ShownRightAfterItsOpener};

const millisecondsTheMouseRests = 120;

const popoverBeside = ({nextElementSibling: beside}: HTMLElement): Maybe<HTMLElement> =>
  maybe(beside instanceof HTMLElement && beside.matches('[popover]') ? beside : undefined);

const showBeside = (opener: HTMLElement): void => {
  popoverBeside(opener).map(popover => not(popover.matches(':popover-open')) && popover.showPopover());
};

const hideBeside = (opener: HTMLElement): void => {
  popoverBeside(opener).map(popover => popover.matches(':popover-open') && popover.hidePopover());
};

export const useShownOnApproach = (): ShownOnApproach => {
  const anchor = `--approached-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`;
  const [pointedAt, setPointedAt] = useState<HTMLElement>();
  const closing = usePopoverClosing();
  useEffect(() => maybe(pointedAt).map(opener => {
    const intent = setTimeout(() => showBeside(opener), millisecondsTheMouseRests);
    return () => clearTimeout(intent);
  }).orElse(() => undefined), [pointedAt]);
  const anchoredTogether = {'--approach-anchor': anchor};
  const showAtOnce = (opener: HTMLElement): void => {
    setPointedAt(undefined);
    showBeside(opener);
  };
  return {
    opener: {
      style: anchoredTogether,
      onPointerEnter: ({pointerType, currentTarget}) => {
        if (pointerType === 'mouse') setPointedAt(currentTarget);
      },
      onPointerLeave: ({pointerType, currentTarget}) => {
        if (pointerType !== 'mouse') return;
        setPointedAt(undefined);
        hideBeside(currentTarget);
      },
      onFocus: ({currentTarget}) => showAtOnce(currentTarget),
      onBlur: ({currentTarget}) => hideBeside(currentTarget),
      onClick: ({currentTarget}) => showAtOnce(currentTarget)
    },
    shown: {
      id: `shown${anchor}`,
      popover: 'auto',
      style: anchoredTogether,
      onBeforeToggle: closing.onBeforeToggle,
      ref: closing.ref,
      onToggle: () => setPointedAt(undefined)
    }
  };
};
