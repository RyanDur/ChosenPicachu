import {ComponentProps, FC} from 'react';
import Handle from '@components/grip.svg';
import {grip} from '../../model';
import {useHydration} from '@components';
import {not} from '@ryandur/sand';
import './RowGrip.css';

export const RowGrip: FC<ComponentProps<'button'> & {position: number}> = ({position, ...button}) =>
  <button {...button}
    type="button"
    tabIndex={0}
    disabled={not(useHydration())}
    className="grip grabbable borderless unfilled smoked-while-disabled focus-ringed"
    aria-label={grip.label(position)}>
    <Handle aria-hidden/>
  </button>;
