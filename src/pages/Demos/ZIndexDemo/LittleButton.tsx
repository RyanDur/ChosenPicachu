import {FC, PropsWithChildren} from 'react';
import {classNames} from '@components';

type LittleButtonAttributes = PropsWithChildren<{
  type?: 'button' | 'submit';
  id?: string;
  className?: string;
  'aria-label'?: string;
  popoverTarget?: string;
  popoverTargetAction?: 'hide';
  onClick?: () => void;
}>;

export const LittleButton: FC<LittleButtonAttributes> = ({
  children,
  type = 'button',
  id,
  className,
  'aria-label': named,
  popoverTarget,
  popoverTargetAction,
  onClick
}) =>
  <button type={type} tabIndex={0} id={id} aria-label={named} popoverTarget={popoverTarget}
    popoverTargetAction={popoverTargetAction} onClick={onClick}
    className={classNames(className,
      'button card hairline-outline rounded-corners paragraph ink attentive reachable badge-before alarm-badge-before')}>
    {children}
  </button>;
