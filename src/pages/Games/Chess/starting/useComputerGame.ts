import {GameAsked, usePlayer} from '@components/lichess';
import {useKeptGames} from '../keptGames';
import {Start, starts} from './starts';
import {useStart} from './useStart';

type ComputerGame = {
  readonly start: Start;
  readonly asksFor: (asked: GameAsked, explains?: (said: string) => void) => void;
};

export const useComputerGame = (): ComputerGame => {
  const {signedInAs, startsComputerGame} = usePlayer();
  const {keep} = useKeptGames();
  const {start, dispatch} = useStart();

  const asksFor = (asked: GameAsked, explains?: (said: string) => void): void => {
    if (starts.isAsking(start)) return;
    dispatch(starts.asked());
    signedInAs().map(() => explains?.(starts.askingSaid));
    startsComputerGame(asked)
      .onSuccess(({id, side, player}) => {
        const isStillSignedIn = signedInAs().map(name => name === player).orElse(false);
        if (isStillSignedIn) {
          keep({
            type: 'online', opponent: {type: 'computer', level: asked.level}, side, clock: asked.clock,
            id, lastPlayed: Date.now(), moves: []
          });
        }
        dispatch(starts.opened({id}));
      })
      .onFailure(why => {
        dispatch(starts.failed({why}));
        starts.reasonFor(why).map(because => explains?.(because));
      });
  };

  return {start, asksFor};
};
