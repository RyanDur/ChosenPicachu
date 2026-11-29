import {FC, PropsWithChildren} from 'react';
import {classNames} from '@components';

type LittleButtonAttributes = PropsWithChildren<{
  id?: string;
  className?: string;
  'aria-label'?: string;
  popoverTarget?: string;
  popoverTargetAction?: 'hide';
}>;

export const LittleButton: FC<LittleButtonAttributes> = ({
  children,
  id,
  className,
  'aria-label': named,
  popoverTarget,
  popoverTargetAction
}) =>
  <button type="button" tabIndex={0} id={id} aria-label={named} popoverTarget={popoverTarget}
    popoverTargetAction={popoverTargetAction}
    className={classNames(className,
      'button card hairline-outline rounded-corners paragraph ink attentive reachable badge-before alarm-badge-before')}>
    {children}
  </button>;
