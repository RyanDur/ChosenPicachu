import {ButtonHTMLAttributes, FC, PropsWithChildren} from 'react';
import {maybe} from '@ryandur/sand';
import {classes, useShownOnApproach} from '@components';
import './PlayedMove.css';

type Props = Pick<ButtonHTMLAttributes<HTMLButtonElement>,
  'aria-current' | 'aria-label' | 'autoFocus' | 'onClick' | 'tabIndex' | 'title'> & {readonly marked: boolean};

export const PlayedMove: FC<PropsWithChildren<Props>> = ({title, onClick, marked, ...button}) => {
  const {opener, shown} = useShownOnApproach();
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
