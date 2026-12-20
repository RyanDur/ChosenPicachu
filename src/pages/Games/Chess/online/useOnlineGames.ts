import {useContext} from 'react';
import {maybe, Maybe, nothing, some} from '@ryandur/sand';
import {unions} from '@components/unions';
import {GameKind} from '../kept';
import {GameGoing, GamesListed} from '../lichess';
import {StillBoard} from '../model';
import {TheOnlineGames} from './theOnlineGames';

type OnlineGame = StillBoard & {readonly kind: GameKind};

type Online = GamesListed & {
  readonly said: string;
  readonly haveArrived: boolean;
  readonly isListed: (id: string) => boolean;
  readonly gameOn: (id: string) => Maybe<OnlineGame>;
};

const missingSaid = {
  busy: 'Lichess is busy, so some of your games may be missing here. Reload the page in a minute to ask again.',
  silent: 'Lichess did not answer, so some of your games may be missing here. Reload the page in a minute to ask again.'
};

const noneListed: GamesListed = {going: [], finished: []};

const asIn = ({level, side, position}: GameGoing, ended: StillBoard['ended']): OnlineGame =>
  ({kind: {type: 'computer', level, side}, position, ended});

export const useOnlineGames = (): Online => {
  const online = useContext(TheOnlineGames);
  const {going, finished} = unions.someCaseOf(online, 'type', {
    listed: ({games}): GamesListed => games
  }).orElse(noneListed);
  const gameOn = (id: string): Maybe<OnlineGame> => maybe(going.find(game => game.id === id))
    .map(game => asIn(game, nothing()))
    .or(() => maybe(finished.find(game => game.id === id)).map(game => asIn(game, some(game.ending))));
  return {
    going,
    finished,
    said: unions.caseOf(online, 'type', {
      asking: (): string => 'Asking Lichess for your games.',
      listed: (): string => '',
      notListed: ({why}): string => missingSaid[why]
    }),
    haveArrived: online.type === 'listed',
    isListed: id => gameOn(id).map(() => true).orElse(false),
    gameOn
  };
};
