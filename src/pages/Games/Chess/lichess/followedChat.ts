import {has, is, maybe, not, Result} from '@ryandur/sand';
import {store} from '@components/store';
import {unions} from '@components/unions';
import {ChatChange, chatChange} from './chatChange';
import {gameChat, Learned, Said} from './gameChat';
import {patience} from './patience';
import {whyLinesMissing, WhyLinesMissing} from './whyLinesMissing';
import {WhyNotKnown} from './whyNotKnown';

export type WhyNotWhole = WhyNotKnown | 'signedOut';

export type ChatHeard = {
  readonly lines: readonly Learned[];
  readonly missing?: WhyLinesMissing;
  readonly isAwaited?: boolean;
};

type Asked = {
  readonly reads: (waiting: AbortSignal) => Result.Async<readonly Said[], WhyNotWhole | 'withheld'>;
  readonly tell: (heard: ChatHeard) => void;
  readonly withheld: () => void;
  readonly leaving: AbortSignal;
};

type FollowedChat = {readonly opened: (shown: readonly Learned[]) => void; readonly hears: (said: Said) => void};

type Chat = {
  readonly lines: readonly Learned[];
  readonly heardWhileAsking: readonly Learned[];
  readonly nextLearned: number;
  readonly waiting?: AbortSignal;
  readonly isOutdated: boolean;
  readonly isWhole: boolean;
  readonly isWithheld: boolean;
  readonly missing?: WhyLinesMissing;
};

const initial: Chat = {
  lines: [], heardWhileAsking: [], nextLearned: 0, isOutdated: false, isWhole: false, isWithheld: false
};

type Matching = {
  readonly lines: readonly Learned[];
  readonly unmatched: readonly Learned[];
  readonly nextLearned: number;
};

// a line already shown keeps its number when Lichess's answer holds it, so the log does not build it again
const learnedFrom = (chat: Chat, answer: readonly Said[]): Matching => answer.reduce(
  ({lines, unmatched, nextLearned}: Matching, said): Matching =>
    maybe(unmatched.find(shown => gameChat.isSame(shown, said))).either(
      (shown): Matching =>
        ({lines: [...lines, shown], unmatched: unmatched.filter(line => line !== shown), nextLearned}),
      (): Matching => ({lines: [...lines, {...said, learned: nextLearned}], unmatched, nextLearned: nextLearned + 1})
    ),
  {lines: [], unmatched: [...chat.lines, ...chat.heardWhileAsking], nextLearned: chat.nextLearned}
);

const afterTheLast = (lines: readonly Learned[], nextLearned: number): number =>
  Math.max(nextLearned, ...lines.map(({learned}) => learned + 1));

const reduce = (chat: Chat, change: ChatChange): Chat => unions.caseOf(change, 'type', {
  asked: ({waiting}): Chat => ({...chat, waiting, isOutdated: false}),
  outdated: (): Chat => ({...chat, isOutdated: true}),
  heard: ({said}): Chat => {
    const heard: Learned = {...said, learned: chat.nextLearned};
    const nextLearned = chat.nextLearned + 1;
    return is(chat.waiting)
      ? {...chat, heardWhileAsking: [...chat.heardWhileAsking, heard], nextLearned}
      : {...chat, lines: [...chat.lines, heard], nextLearned};
  },
  answered: ({lines}): Chat => {
    const {lines: answered, unmatched, nextLearned} = learnedFrom(chat, lines);
    return {
      ...initial,
      isWhole: true,
      isOutdated: chat.isOutdated,
      nextLearned,
      lines: [...answered, ...unmatched.filter(line => chat.heardWhileAsking.includes(line))]
    };
  },
  refused: ({missing}): Chat => ({
    ...initial,
    lines: [...chat.lines, ...chat.heardWhileAsking],
    nextLearned: chat.nextLearned,
    missing,
    isWithheld: not(has(missing))
  }),
  keptWhileWaiting: ({lines}): Chat => is(chat.lines.length || chat.heardWhileAsking.length)
    ? chat
    : {...chat, lines, nextLearned: afterTheLast(lines, chat.nextLearned)}
});

export const followedChat = ({reads, tell, withheld, leaving}: Asked): FollowedChat => {
  const chat = store<Chat, ChatChange>({slice: {initial, reduce}});

  const isStillWaiting = (waiting: AbortSignal): boolean => not(leaving.aborted) && chat.state.waiting === waiting;

  const refused = (why: WhyNotWhole | 'withheld'): void => {
    if (whyLinesMissing.isOne(why)) {
      chat.dispatch(chatChange.refused(why));
      return tell({lines: chat.state.lines, missing: why});
    }
    chat.dispatch(chatChange.refused());
  };

  const asksWithin = (waiting: AbortSignal): void => {
    chat.dispatch(chatChange.asked(waiting));
    reads(waiting)
      .onSuccess(lines => {
        if (isStillWaiting(waiting)) answered(lines, waiting);
      })
      .onFailure(why => {
        if (isStillWaiting(waiting)) refused(why);
        if (why === 'withheld' && not(leaving.aborted)) withheld();
      });
  };

  const answered = (lines: readonly Said[], waiting: AbortSignal): void => {
    chat.dispatch(chatChange.answered(lines));
    // a line that came while Lichess was asked may be in its answer or not, and nothing tells the two apart
    if (chat.state.isOutdated) return asksWithin(waiting);
    tell({lines: chat.state.lines});
  };

  const asks = (): void => {
    if (is(chat.state.waiting)) return chat.dispatch(chatChange.outdated());
    const waiting = patience.runsOutOnLeaving(patience.whenStaying, leaving);
    waiting.addEventListener('abort', () => {
      if (isStillWaiting(waiting)) refused('silent');
    });
    asksWithin(waiting);
  };

  return {
    opened: shown => {
      chat.dispatch(chatChange.keptWhileWaiting(shown));
      asks();
    },
    hears: said => {
      chat.dispatch(chatChange.heard(said));
      if (is(chat.state.waiting) || not(chat.state.isWhole)) asks();
      const {lines, heardWhileAsking, missing, isWithheld, waiting} = chat.state;
      if (not(isWithheld)) tell({lines: [...lines, ...heardWhileAsking], missing, isAwaited: is(waiting)});
    }
  };
};
