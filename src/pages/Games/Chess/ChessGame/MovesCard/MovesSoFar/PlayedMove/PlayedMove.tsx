import {ButtonHTMLAttributes, FC, PropsWithChildren} from 'react';
import {is, maybe} from '@ryandur/sand';
import {classes, useShownOnApproach} from '@components';
import {useChessGame} from '../../../../Context';
import './PlayedMove.css';

type Props = Pick<ButtonHTMLAttributes<HTMLButtonElement>,
  'aria-current' | 'aria-label' | 'autoFocus' | 'onClick' | 'onKeyDown' | 'tabIndex' | 'title'>;

export const PlayedMove: FC<PropsWithChildren<Props>> = ({title, onClick, ...button}) => {
  const {opener, shown} = useShownOnApproach();
  const marked = useChessGame().reading.hasEnded() && is(button['aria-current']);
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
