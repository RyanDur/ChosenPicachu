import {FC, PropsWithChildren, useEffect, useEffectEvent, useMemo, useReducer} from 'react';
import {useNavigate} from 'react-router';
import {useCarriedAddress} from '@navigation/searchParams';
import {chessPlaces} from '../chessAddress';
import {starts} from './starts';
import {StartContext} from './startContext';

export const StartProvider: FC<PropsWithChildren> = ({children}) => {
  const [start, dispatch] = useReducer(starts.reduce, starts.initial);
  const carried = useCarriedAddress().without(chessPlaces.namesDroppedAtBoard);
  const navigate = useNavigate();

  const goesToTheBoard = useEffectEvent((id: string) => {
    void navigate(carried.toward(chessPlaces.toGame(id)).address);
  });

  useEffect(() => {
    starts.whenOpened(start, id => goesToTheBoard(id));
  }, [start]);

  const heldStart = useMemo(() => ({start, dispatch}), [start]);
  return <StartContext.Provider value={heldStart}>{children}</StartContext.Provider>;
};
