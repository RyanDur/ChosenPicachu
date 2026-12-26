import {ButtonHTMLAttributes, FC, PropsWithChildren} from 'react';
import {maybe} from '@ryandur/sand';
import {classes} from '@components';
import {useShownOnApproach} from '@components/shownOnApproach';
import './PlayedMove.css';

type Props = Pick<ButtonHTMLAttributes<HTMLButtonElement>,
  'aria-current' | 'aria-label' | 'onClick' | 'tabIndex' | 'title'>;

export const PlayedMove: FC<PropsWithChildren<Props>> = ({title, onClick, ...button}) => {
  const {opener, shown} = useShownOnApproach();
  return <>
    <button {...button} {...opener} type="button"
      className={classes.of('played-move borderless rounded-corners focus-ringed reachable',
        button['aria-current'] === true ? 'club-marked bold' : 'unfilled')}
      onClick={event => {
        opener.onClick(event);
        maybe(onClick).map(press => press(event));
      }}/>
    <span {...shown} className="move-in-words club-ink-filled borderless rounded-corners caption"
      aria-hidden="true">{title}</span>
  </>;
};
