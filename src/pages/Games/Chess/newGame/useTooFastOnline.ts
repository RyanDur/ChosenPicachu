import {nothing} from '@ryandur/sand';
import {clocks} from '../clock';
import {useNewGameClock} from './newGameClock';
import {useAgainst} from './newGameFriend';

type TooFastOnline = {
  readonly isTooFast: boolean;
  readonly tooFastSaid: string;
  readonly enoughSaid: string;
};

const tooFastSaid = 'Too fast for an online game.';

export const useTooFastOnline = (): TooFastOnline => {
  const against = useAgainst();
  const {clock} = useNewGameClock();
  const enough = against === 'someoneHere' ? nothing() : clocks.enoughOnline(clock);
  return {
    isTooFast: enough.map(() => true).orElse(false),
    tooFastSaid,
    enoughSaid: enough
      .map(needed => `${tooFastSaid} Lichess takes 3 minutes each or more here, or ${needed}.`)
      .orElse('')
  };
};
