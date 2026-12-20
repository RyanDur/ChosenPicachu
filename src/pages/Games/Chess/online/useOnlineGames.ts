import {useContext} from 'react';
import {has, maybe, Maybe, nothing, some} from '@ryandur/sand';
import {unions} from '@components/unions';
import {PlayersTimeLeft} from '../clock';
import {GameKind} from '../kept';
import {GameGoing, GamesListed, noneListed} from '../lichess';
import {StillBoard} from '../model';
import {TheOnlineGames} from './theOnlineGames';

type OnlineGame = StillBoard & {
  readonly kind: Extract<GameKind, {type: 'computer'}>;
  readonly playersTimeLeft?: PlayersTimeLeft;
};

type Online = GamesListed & {
  readonly said: string;
  readonly haveArrived: boolean;
  readonly mayBeListed: (id: string, kind: GameKind) => boolean;
  readonly gameOn: (id: string) => Maybe<OnlineGame>;
};

const missingSaid = {
  busy: 'Lichess is busy, so some of your games may be missing here. Reload the page in a minute to ask again.',
  silent: 'Lichess did not answer, so some of your games may be missing here. Reload the page in a minute to ask again.'
};

const asIn = (
  {level, side, clock, position, playersTimeLeft}: GameGoing, ended: StillBoard['ended']
): OnlineGame => ({kind: {type: 'computer', level, side, clock}, position, playersTimeLeft, ended});

export const useOnlineGames = (): Online => {
  const online = useContext(TheOnlineGames);
  const {going, finished} = unions.someCaseOf(online, 'type', {
    listed: ({games}): GamesListed => games
  }).orElse(noneListed);
  const gameOn = (id: string): Maybe<OnlineGame> => maybe(going.find(game => game.id === id))
    .map(game => asIn(game, nothing()))
    .or(() => maybe(finished.find(game => game.id === id)).map(game => asIn(game, some(game.ending))));
  const isAsking = online.type === 'asking' && has(online.player);
  return {
    going,
    finished,
    said: unions.caseOf(online, 'type', {
      asking: (): string => 'Asking Lichess for your games.',
      listed: (): string => '',
      notListed: ({why}): string => missingSaid[why]
    }),
    haveArrived: online.type === 'listed',
    mayBeListed: (id, {type}) => gameOn(id).map(() => true).orElse(isAsking && type === 'computer'),
    gameOn
  };
};
