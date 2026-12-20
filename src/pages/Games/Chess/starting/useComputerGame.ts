import {useEffect, useEffectEvent} from 'react';
import {useNavigate} from 'react-router';
import {useCarriedAddress} from '@navigation/search-params';
import {chessPlaces} from '../chessPlaces';
import {useKeptGames} from '../kept';
import {ColorAsked, usePlayer} from '../lichess';
import {Start, starts} from './starts';
import {useStart} from './useStart';

type GameAsked = {readonly level: number; readonly color: ColorAsked};

type ComputerGame = {
  readonly start: Start;
  readonly asksFor: (asked: GameAsked, explains?: (because: string) => void) => void;
};

export const useComputerGame = (): ComputerGame => {
  const {signedInAs, startsComputerGame} = usePlayer();
  const {keep} = useKeptGames();
  const {start, dispatch} = useStart();
  const carried = useCarriedAddress().without(chessPlaces.leftAtTheBoard);
  const navigate = useNavigate();

  const asksFor = (asked: GameAsked, explains?: (because: string) => void): void => {
    if (starts.isAsking(start)) return;
    dispatch(starts.asked());
    startsComputerGame(asked)
      .onSuccess(({id, side, player}) => {
        const isStillSignedIn = signedInAs().map(name => name === player).orElse(false);
        if (isStillSignedIn) {
          keep({type: 'computer', level: asked.level, side, id, lastPlayed: Date.now(), moves: []});
        }
        dispatch(starts.opened(id));
      })
      .onFailure(why => {
        dispatch(starts.failed(why));
        starts.reasonFor(why).map(because => explains?.(because));
      });
  };

  const goesToTheBoard = useEffectEvent((id: string) => {
    void navigate(carried.toward(chessPlaces.toGame(id)).address);
  });

  useEffect(() => {
    starts.whenOpened(start, id => goesToTheBoard(id));
  }, [start]);

  return {start, asksFor};
};
