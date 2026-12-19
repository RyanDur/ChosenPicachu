import {ButtonHTMLAttributes, FC, PropsWithChildren} from 'react';
import {useShownOnApproach} from '@components';
import './PlayedMove.css';

type Props = Pick<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'tabIndex' | 'title'>;

export const PlayedMove: FC<PropsWithChildren<Props>> = ({title, ...button}) => {
  const {opener, shown} = useShownOnApproach();
  return <>
    <button {...button} {...opener} type="button"
      className="played-move borderless unfilled rounded-corners focus-ringed reachable"/>
    <span {...shown} className="move-in-words club-ink-filled borderless rounded-corners caption"
      aria-hidden="true">{title}</span>
  </>;
};
