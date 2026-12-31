import {maybe, Maybe, not, nothing} from '@ryandur/sand';
import {counted, WholeGame} from '@components/chess/clock';
import {unions} from '@components/unions';
import {fastestGame} from '@components/lichess/clocks';
import {useNewGameClock} from '../newGameClock';
import {OpponentChoice, useOpponentChoice} from '../newGameFriend';

type SpeedWarning = {
  readonly isTooFast: boolean;
  readonly tooFastSaid: string;
  readonly enoughSaid: string;
};

const isPlayedOnLichess: Readonly<Record<OpponentChoice, boolean>> = {computer: true, friend: true, someoneHere: false};

const tooFastSaid = 'Too fast for an online game.';

const shortestSaid = counted.of(fastestGame.shortest.amount, fastestGame.shortest.unit);

export const useSpeedWarning = (): SpeedWarning => {
  const against = useOpponentChoice();
  const {clock} = useNewGameClock();
  const enough = isPlayedOnLichess[against] ? maybe(clock).mBind(chosen => unions.caseOf(chosen, {
    wholeGame: (whole): Maybe<WholeGame> => fastestGame.insteadOfTooFast(whole),
    eachMove: (): Maybe<WholeGame> => nothing()
  })) : nothing();
  return {
    isTooFast: not(enough.isNothing),
    tooFastSaid,
    enoughSaid: enough
      .map(({amount, unit, secondsAdded}) => `${tooFastSaid} Lichess takes ${shortestSaid} each or more here, ` +
        `or ${counted.of(amount, unit)} with ${secondsAdded} or more seconds added after each move.`)
      .orElse('')
  };
};
