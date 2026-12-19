import {CSSProperties, HTMLAttributes, useId, useState} from 'react';
import {Maybe, maybe, not} from '@ryandur/sand';

type Intent = ReturnType<typeof setTimeout>;

type Opener = Required<Pick<HTMLAttributes<HTMLElement>,
  'onPointerEnter' | 'onPointerLeave' | 'onFocus' | 'onBlur' | 'onClick'>> & {readonly style: CSSProperties};

type Shown = Required<Pick<HTMLAttributes<HTMLElement>, 'id' | 'popover' | 'onToggle'>> & {readonly style: CSSProperties};

type ShownOnApproach = {readonly opener: Opener; readonly shown: Shown};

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
  const [intent, setIntent] = useState<Intent>();
  const style = {'--approach-anchor': anchor};
  const showAtOnce = (opener: HTMLElement): void => {
    clearTimeout(intent);
    showBeside(opener);
  };
  return {
    opener: {
      style,
      onPointerEnter: ({pointerType, currentTarget}) => {
        if (pointerType === 'mouse') setIntent(setTimeout(() => showBeside(currentTarget), 120));
      },
      onPointerLeave: ({pointerType, currentTarget}) => {
        if (pointerType !== 'mouse') return;
        clearTimeout(intent);
        hideBeside(currentTarget);
      },
      onFocus: ({currentTarget}) => showAtOnce(currentTarget),
      onBlur: ({currentTarget}) => hideBeside(currentTarget),
      onClick: ({currentTarget}) => showAtOnce(currentTarget)
    },
    shown: {id: `shown${anchor}`, popover: 'auto', style, onToggle: () => clearTimeout(intent)}
  };
};
