import {FC} from 'react';
import {not} from '@ryandur/sand';
import {useMovesCard} from './useMovesCard';

export const HowToReachTheMenu: FC = () => {
  const {shown} = useMovesCard();
  return not(shown) && <> <span>Show the details to reach it.</span></>;
};
