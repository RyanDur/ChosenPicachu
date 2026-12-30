import {ButtonHTMLAttributes, FC, PropsWithChildren} from 'react';
import {is, maybe} from '@ryandur/sand';
import {classes, useApproachPopover} from '@components';
import {useGameReading} from '../../../../game/gameReading';
import './PlayedMove.css';

type Props = Pick<ButtonHTMLAttributes<HTMLButtonElement>,
  'aria-current' | 'aria-label' | 'autoFocus' | 'onClick' | 'onKeyDown' | 'tabIndex' | 'title'>;

export const PlayedMove: FC<PropsWithChildren<Props>> = ({title, onClick, ...button}) => {
  const {opener, shown} = useApproachPopover();
  const marked = useGameReading().hasEnded() && is(button['aria-current']);
  return <>
    <button {...button} {...opener} type="button"
      className={classes.of('played-move borderless rounded-corners focus-ringed reachable',
        marked ? 'club-marked bold' : 'unfilled')}
      onClick={event => {
        opener.onClick(event);
        maybe(onClick).map(press => press(event));
      }}/>
    <span {...shown} className="move-in-words club-ink-filled borderless rounded-corners caption"
      aria-hidden="true">{title}</span>
  </>;
};
