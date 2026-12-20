import {FC, PropsWithChildren, useEffect, useEffectEvent, useMemo, useReducer} from 'react';
import {useNavigate} from 'react-router';
import {useCarriedAddress} from '@navigation/search-params';
import {chessPlaces} from '../chessPlaces';
import {starts} from './starts';
import {TheStart} from './theStart';

export const StartContext: FC<PropsWithChildren> = ({children}) => {
  const [start, dispatch] = useReducer(starts.reduce, starts.initial);
  const carried = useCarriedAddress().without(chessPlaces.leftAtTheBoard);
  const navigate = useNavigate();

  const goesToTheBoard = useEffectEvent((id: string) => {
    void navigate(carried.toward(chessPlaces.toGame(id)).address);
  });

  useEffect(() => {
    starts.whenOpened(start, id => goesToTheBoard(id));
  }, [start]);

  const theStart = useMemo(() => ({start, dispatch}), [start]);
  return <TheStart.Provider value={theStart}>{children}</TheStart.Provider>;
};
