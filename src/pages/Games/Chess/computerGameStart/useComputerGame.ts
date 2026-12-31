import {ComputerGameTerms, useGameActs, usePlayer} from '@components/lichess';
import {usePageTime} from '@page/pageTime';
import {useKeptGames} from '../keptGames';
import {Start, starts} from './starts';
import {useStart} from './useStart';

type ComputerGame = {
  readonly start: Start;
  readonly asksFor: (terms: ComputerGameTerms, explains?: (said: string) => void) => void;
};

export const useComputerGame = (): ComputerGame => {
  const {signedInAs} = usePlayer();
  const {startsComputerGame} = useGameActs();
  const {keep} = useKeptGames();
  const {start, dispatch} = useStart();
  const time = usePageTime();

  const asksFor = (terms: ComputerGameTerms, explains?: (said: string) => void): void => {
    if (starts.isAsking(start)) return;
    dispatch(starts.asked());
    signedInAs().map(() => explains?.(starts.askingSaid));
    startsComputerGame(terms)
      .onSuccess(({id, side, player}) => {
        const isStillSignedIn = signedInAs().map(name => name === player).orElse(false);
        if (isStillSignedIn) {
          keep({
            type: 'online', opponent: {type: 'computer', level: terms.level}, side, clock: terms.clock,
            id, lastPlayed: time.now(), moves: []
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
