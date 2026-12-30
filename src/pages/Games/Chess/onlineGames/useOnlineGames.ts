import {useContext} from 'react';
import {maybe, Maybe, not, nothing, some} from '@ryandur/sand';
import {unions} from '@components/unions';
import {PlayersTimeLeft} from '@components/chess/clock';
import {StillBoard} from '@components/chess/game';
import {LichessGame, GameList, emptyGameList, MissingGamesReason} from '@components/lichess/listedGames';
import {GameKind} from '../gameKind';
import {useKeptGames} from '../keptGames';
import {OnlineGamesContext} from './onlineGamesContext';

type OnlineGame = StillBoard & {
  readonly kind: Extract<GameKind, {type: 'online'}>;
  readonly playersTimeLeft?: PlayersTimeLeft;
};

type DatedGameList = {readonly games: GameList; readonly askedAt: number};

type OnlineGamesView = Pick<GameList, 'going' | 'finished'> & {
  readonly said: string;
  readonly areAllHere: boolean;
  readonly mayBeListed: (id: string, kind: GameKind) => boolean;
  readonly gameOn: (id: string) => Maybe<OnlineGame>;
};

const missingSaid: Record<MissingGamesReason, string> = {
  busy: 'Lichess is busy, so some of your games may be missing here. Reload the page in a minute to ask again.',
  silent: 'Lichess did not answer, so some of your games may be missing here. Reload the page in a minute to ask again.'
};

const hiddenSaid = 'Lichess hides the board in blindfold mode, so some games in progress may be missing here.';

const asIn = (
  {opponent, side, clock, position}: LichessGame, ended: StillBoard['ended']
): OnlineGame => ({kind: {type: 'online', opponent, side, clock}, position, ended});

export const useOnlineGames = (): OnlineGamesView => {
  const online = useContext(OnlineGamesContext);
  const {yours, isYours} = useKeptGames();
  const {games, askedAt} = unions.someCaseOf(online, {
    listed: (answer): DatedGameList => answer
  }).orElse({games: emptyGameList, askedAt: Infinity});
  const isListed = (id: string): boolean => [...games.going, ...games.finished].some(game => game.id === id);
  const wasPlayedSince = (id: string): boolean => yours.some(kept => kept.id === id && kept.lastPlayed > askedAt);
  const isUpToDate = ({id}: {readonly id: string}): boolean => not(wasPlayedSince(id));
  const going = games.going.filter(isUpToDate);
  const finished = games.finished.filter(isUpToDate);
  const gameOn = (id: string): Maybe<OnlineGame> => maybe(going.find(game => game.id === id))
    .map((game): OnlineGame => ({...asIn(game, nothing()), playersTimeLeft: game.playersTimeLeft}))
    .or(() => maybe(finished.find(game => game.id === id)).map(game => asIn(game, some(game.ending))));
  const areAllHere = online.type === 'listed' && unions.caseOf(games, {
    all: ({hidden}): boolean => hidden.every(isYours),
    onlyGoing: (): boolean => false
  });
  const isAsking = online.type === 'asking';
  return {
    going,
    finished,
    said: unions.caseOf(online, {
      nobody: (): string => '',
      asking: (): string => 'Asking Lichess for your games.',
      listed: (): string => unions.caseOf(games, {
        all: (): string => areAllHere ? '' : hiddenSaid,
        onlyGoing: ({why}): string => missingSaid[why]
      }),
      notListed: ({why}): string => missingSaid[why]
    }),
    areAllHere,
    mayBeListed: (id, {type}) => isListed(id) || type === 'online' && (isAsking || wasPlayedSince(id)),
    gameOn
  };
};
