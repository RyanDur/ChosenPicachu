import {nothing} from '@ryandur/sand';
import {clocks} from './clock';
import {useNewGameClock} from './newGameClock';
import {useNewGame} from './useNewGame';

type TooFastOnline = {
  readonly isTooFast: boolean;
  readonly tooFastSaid: string;
  readonly enoughSaid: string;
};

const tooFastSaid = 'Too fast for an online game.';

export const useTooFastOnline = (): TooFastOnline => {
  const {players} = useNewGame();
  const {clock} = useNewGameClock();
  const enough = players === '1' ? clocks.enoughOnline(clock) : nothing();
  return {
    isTooFast: enough.map(() => true).orElse(false),
    tooFastSaid,
    enoughSaid: enough
      .map(needed => `${tooFastSaid} Lichess takes 3 minutes each or more here, or ${needed}.`)
      .orElse('')
  };
};
