import {maybe, Maybe, nothing} from '@ryandur/sand';
import {counted, WholeGame} from '@components/chess/clock';
import {unions} from '@components/unions';
import {fastestGame} from '@components/lichess/clocks';
import {useNewGameClock} from '../newGameClock';
import {useOpponentChoice} from '../newGameFriend';

type SpeedWarning = {
  readonly isTooFast: boolean;
  readonly tooFastSaid: string;
  readonly enoughSaid: string;
};

const tooFastSaid = 'Too fast for an online game.';

const shortestSaid = counted.of(fastestGame.shortest.amount, fastestGame.shortest.unit);

export const useSpeedWarning = (): SpeedWarning => {
  const against = useOpponentChoice();
  const {clock} = useNewGameClock();
  const enough = against === 'someoneHere' ? nothing() : maybe(clock).mBind(chosen => unions.caseOf(chosen, {
    wholeGame: (whole): Maybe<WholeGame> => fastestGame.insteadOfTooFast(whole),
    eachMove: (): Maybe<WholeGame> => nothing()
  }));
  return {
    isTooFast: enough.map(() => true).orElse(false),
    tooFastSaid,
    enoughSaid: enough
      .map(({amount, unit, secondsAdded}) => `${tooFastSaid} Lichess takes ${shortestSaid} each or more here, ` +
        `or ${counted.of(amount, unit)} with ${secondsAdded} or more seconds added after each move.`)
      .orElse('')
  };
};
