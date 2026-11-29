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
  disabled?: boolean;
}>;

export const LittleButton: FC<LittleButtonAttributes> = ({
  children,
  type = 'button',
  id,
  className,
  'aria-label': named,
  popoverTarget,
  popoverTargetAction,
  onClick,
  disabled
}) =>
  <button type={type} tabIndex={0} id={id} aria-label={named} popoverTarget={popoverTarget}
    popoverTargetAction={popoverTargetAction} onClick={onClick} disabled={disabled}
    className={classNames(className,
      'button little-button card hairline-outline rounded-corners paragraph ink attentive reachable badge-before alarm-badge-before')}>
    {children}
  </button>;
