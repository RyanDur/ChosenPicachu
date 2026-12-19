import {FC} from 'react';
import {gameMenuId} from './gameMenuId';
import {movesCardId} from './movesCardId';
import {useDetails} from './useDetails';

export const DetailsFold: FC = () => {
  const {shown, hideOrShow} = useDetails();
  return <button type="button" aria-expanded={shown} aria-controls={movesCardId} onClick={hideOrShow}
    popoverTarget={gameMenuId} popoverTargetAction="hide"
    className="chess-details-fold club-pressable hairline-outline rounded-corners paragraph bold reachable">
    {shown ? 'Hide details' : 'Show details'}</button>;
};
