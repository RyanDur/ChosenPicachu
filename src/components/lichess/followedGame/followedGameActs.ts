import {asyncFailure, asyncSuccess, has, maybe, not, Result} from '@ryandur/sand';
import {unions} from '@components/unions';
import type {LichessTime} from '../lichessTime';
import type {PlayerAccess} from '../playerAccess';
import type {LichessRequest} from '../playerRequest';
import type {ReadFailure} from '../readFailure';
import type {Rest} from '../requestQueue';
import {account, type HeldSignIn} from '../signIn';
import {ChatReadFailure, followedChat} from './followedChat';
import {ChatLine, gameChat, NamedLine, Names} from './gameChat';
import {GameNews, gameStream} from './gameStream';

type ShownGame = {readonly id: string; readonly shown: () => readonly ChatLine[]};

type WaitingChat = {readonly id: string; readonly opponent: string};

type ChatFollower = {
  readonly id: string;
  readonly tell: (news: GameNews) => void;
  readonly leaving: AbortSignal;
};

export type FollowedGameActs = {
  readonly followsGame: (game: ShownGame, tell: (news: GameNews) => void) => () => void;
  readonly readsWaitingChat: (chat: WaitingChat, tell: (news: GameNews) => void) => () => void;
};

type FollowedGameNeeds = LichessRequest & {
  readonly access: Pick<PlayerAccess, 'signedIn' | 'reads' | 'follows'>;
  readonly learned: HeldSignIn['learned'];
  readonly rest: Rest;
  readonly after: LichessTime['after'];
};

const isLast = (news: GameNews): boolean => unions.caseOf(news, {
  position: ({ending}): boolean => has(ending),
  chat: (): boolean => false,
  chatAskedFor: (): boolean => false,
  chatWithheld: (): boolean => false,
  fellBehind: (): boolean => false,
  followedBy: (): boolean => false,
  notFound: (): boolean => true,
  tooFast: (): boolean => true,
  notStandard: (): boolean => true,
  unreadable: (): boolean => true,
  signInEnded: (): boolean => true
});

export const followedGameActs = (
  {access, learned, rest, after, ...request}: FollowedGameNeeds
): FollowedGameActs => {
  const isChildAccount = (): Result.Async<boolean, ReadFailure | 'signedOut'> =>
    access.reads<boolean, ReadFailure>(({token, isChildAccount: known}) => maybe(known).either(
      answer => asyncSuccess<boolean, ReadFailure>(answer),
      () => account.isChild({...request, token})
        .onSuccess(answer => learned({token, isChildAccount: answer}))
    ));

  // Lichess leaves chat out of a child's game stream; its /chat answer does not check
  const readsChat = (
    {id, tell, leaving}: ChatFollower
  ): Result.Async<readonly NamedLine[], ChatReadFailure | 'withheld'> => isChildAccount()
    .onSuccess(isChild => {
      if (not(isChild || leaving.aborted)) tell({type: 'chatAskedFor'});
    })
    .mBind(isChild => isChild
      ? asyncFailure<ChatReadFailure | 'withheld', readonly NamedLine[]>('withheld')
      : access.reads<readonly NamedLine[], ReadFailure>(({token}) =>
        gameChat.read({...request, token, id, leaving})));

  const readsChatOnce = ({id, tell, leaving}: ChatFollower, names: Names): void => followedChat({
    reads: () => readsChat({id, tell, leaving}),
    tell: ({lines, ...news}) => tell({type: 'chat', lines: gameChat.between(names, lines), ...news}),
    withheld: () => tell({type: 'chatWithheld'}),
    leaving
  }).opened([]);

  return {
    followsGame: (shownGame, tell) => access.follows<GameNews>({
      turnOf: () => `chess-game:${shownGame.id}`,
      inTab: tab => tell({type: 'followedBy', tab}),
      listens: ({token, name}, hears) => gameStream.listen({
        ...shownGame, lichess: request.lichess, token, player: name, rest, timeouts: request.timeouts, after,
        readsChat: leaving => readsChat({id: shownGame.id, tell: hears, leaving})
      }, hears),
      isLast,
      tell
    }),
    readsWaitingChat: ({id, opponent}, tell) => access.signedIn().map(({name}) => {
      const leaving = new AbortController();
      readsChatOnce({id, tell, leaving: leaving.signal}, {player: name, opponent});
      return () => leaving.abort();
    }).orElse(() => undefined)
  };
};
