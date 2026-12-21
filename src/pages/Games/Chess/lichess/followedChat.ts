import {is, not, Result} from '@ryandur/sand';
import {store} from '@components/store';
import {unions} from '@components/unions';
import {ChatChange, chatChange} from './chatChange';
import {gameChat, Said} from './gameChat';
import {whyLinesMissing, WhyLinesMissing} from './whyLinesMissing';
import {WhyNotKnown} from './whyNotKnown';

export type WhyNotWhole = WhyNotKnown | 'signedOut';

export type ChatHeard = {readonly lines: readonly Said[]; readonly missing?: WhyLinesMissing};

type Asked = {
  readonly reads: () => Result.Async<readonly Said[], WhyNotWhole | 'withheld'>;
  readonly tell: (heard: ChatHeard) => void;
};

type FollowedChat = {readonly opened: (shown: readonly Said[]) => void; readonly hears: (said: Said) => void};

type Chat = {
  readonly lines: readonly Said[];
  readonly heardWhileAsking: readonly Said[];
  readonly isAsking: boolean;
  readonly isOutdated: boolean;
  readonly isWhole: boolean;
};

const initial: Chat = {lines: [], heardWhileAsking: [], isAsking: false, isOutdated: false, isWhole: false};

const reduce = (chat: Chat, change: ChatChange): Chat => unions.caseOf(change, 'type', {
  asked: (): Chat => ({...chat, isAsking: true, isOutdated: false}),
  outdated: (): Chat => ({...chat, isOutdated: true}),
  heard: ({said}): Chat => chat.isAsking
    ? {...chat, heardWhileAsking: [...chat.heardWhileAsking, said]}
    : {...chat, lines: [...chat.lines, said]},
  answered: ({lines}): Chat => ({
    ...initial,
    isWhole: true,
    isOutdated: chat.isOutdated,
    lines: [...lines, ...chat.heardWhileAsking.filter(said => not(lines.some(line => gameChat.isSame(line, said))))]
  }),
  refused: (): Chat => ({...initial, lines: [...chat.lines, ...chat.heardWhileAsking]}),
  // a tab that takes over a game already shows what it read while it waited
  shown: ({lines}): Chat => is(chat.lines.length) ? chat : {...chat, lines}
});

export const followedChat = ({reads, tell}: Asked): FollowedChat => {
  const chat = store<Chat, ChatChange>({slice: {initial, reduce}});

  const answered = (lines: readonly Said[]): void => {
    chat.dispatch(chatChange.answered(lines));
    // a line that came while Lichess was asked may be in its answer or not, and nothing tells the two apart
    if (chat.state.isOutdated) return asks();
    tell({lines: chat.state.lines});
  };

  const refused = (why: WhyNotWhole | 'withheld'): void => {
    chat.dispatch(chatChange.refused());
    if (whyLinesMissing.isOne(why)) tell({lines: chat.state.lines, missing: why});
  };

  const asks = (): void => {
    if (chat.state.isAsking) return chat.dispatch(chatChange.outdated());
    chat.dispatch(chatChange.asked());
    reads().onSuccess(answered).onFailure(refused);
  };

  return {
    opened: shown => {
      chat.dispatch(chatChange.shown(shown));
      asks();
    },
    hears: said => {
      chat.dispatch(chatChange.heard(said));
      if (chat.state.isAsking || not(chat.state.isWhole)) return asks();
      tell({lines: chat.state.lines});
    }
  };
};
