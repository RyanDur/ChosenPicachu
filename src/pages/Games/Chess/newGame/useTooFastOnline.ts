import {nothing} from '@ryandur/sand';
import {counted} from '@components/chess/clock';
import {fastestGame} from '../lichess';
import {useNewGameClock} from './newGameClock';
import {useAgainst} from './newGameFriend';

type TooFastOnline = {
  readonly isTooFast: boolean;
  readonly tooFastSaid: string;
  readonly enoughSaid: string;
};

const tooFastSaid = 'Too fast for an online game.';

const shortestSaid = counted.of(fastestGame.shortest.amount, fastestGame.shortest.unit);

export const useTooFastOnline = (): TooFastOnline => {
  const against = useAgainst();
  const {clock} = useNewGameClock();
  const enough = against === 'someoneHere' ? nothing() : fastestGame.insteadOfTooFast(clock);
  return {
    isTooFast: enough.map(() => true).orElse(false),
    tooFastSaid,
    enoughSaid: enough
      .map(({amount, unit, secondsAdded}) => `${tooFastSaid} Lichess takes ${shortestSaid} each or more here, ` +
        `or ${counted.of(amount, unit)} with ${secondsAdded} or more seconds added after each move.`)
      .orElse('')
  };
};
