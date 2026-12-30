import {has, is, maybe, not, Result} from '@ryandur/sand';
import {reducers, store} from '@components/store';
import {ChatChange, chatChange} from './chatChange';
import {gameChat, Learned, Said} from './gameChat';
import {whyLinesMissing, WhyLinesMissing} from './whyLinesMissing';
import {ReadFailure} from '../readFailure';

export type WhyNotWhole = ReadFailure | 'signedOut';

export type ChatHeard = {
  readonly lines: readonly Learned[];
  readonly missing?: WhyLinesMissing;
  readonly isAwaited?: boolean;
};

type Asked = {
  readonly reads: (leaving: AbortSignal) => Result.Async<readonly Said[], WhyNotWhole | 'withheld'>;
  readonly tell: (heard: ChatHeard) => void;
  readonly withheld: () => void;
  readonly leaving: AbortSignal;
};

type FollowedChat = {readonly opened: (shown: readonly Learned[]) => void; readonly hears: (said: Said) => void};

type Chat = {
  readonly lines: readonly Learned[];
  readonly heardWhileAsking: readonly Learned[];
  readonly nextLearned: number;
  readonly isAsking: boolean;
  readonly isOutdated: boolean;
  readonly isWhole: boolean;
  readonly isWithheld: boolean;
  readonly missing?: WhyLinesMissing;
};

const initial: Chat = {
  lines: [], heardWhileAsking: [], nextLearned: 0, isAsking: false, isOutdated: false, isWhole: false, isWithheld: false
};

type Matching = {
  readonly lines: readonly Learned[];
  readonly unmatched: readonly Learned[];
  readonly nextLearned: number;
};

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

const reduce = reducers.from<Chat, ChatChange>({
  asked: (chat): Chat => ({...chat, isAsking: true, isOutdated: false}),
  outdated: (chat): Chat => ({...chat, isOutdated: true}),
  heard: (chat, {said}): Chat => {
    const heard: Learned = {...said, learned: chat.nextLearned};
    const nextLearned = chat.nextLearned + 1;
    return chat.isAsking
      ? {...chat, heardWhileAsking: [...chat.heardWhileAsking, heard], nextLearned}
      : {...chat, lines: [...chat.lines, heard], nextLearned};
  },
  answered: (chat, {lines}): Chat => {
    const {lines: answered, unmatched, nextLearned} = learnedFrom(chat, lines);
    return {
      ...initial,
      isWhole: true,
      nextLearned,
      lines: [...answered, ...unmatched.filter(line => chat.heardWhileAsking.includes(line))]
    };
  },
  refused: (chat, {missing}): Chat => ({
    ...initial,
    lines: [...chat.lines, ...chat.heardWhileAsking],
    nextLearned: chat.nextLearned,
    missing,
    isWithheld: not(has(missing))
  }),
  keptWhileWaiting: (chat, {lines}): Chat => is(chat.lines.length || chat.heardWhileAsking.length)
    ? chat
    : {...chat, lines, nextLearned: afterTheLast(lines, chat.nextLearned)}
});

export const followedChat = ({reads, tell, withheld, leaving}: Asked): FollowedChat => {
  const chat = store<Chat, ChatChange>({slice: {initial, reduce}});

  const unlessLeft = <T>(goesOn: (heard: T) => void) => (heard: T): void => {
    if (not(leaving.aborted)) goesOn(heard);
  };

  const answered = (lines: readonly Said[]): void => {
    const {isOutdated} = chat.state;
    chat.dispatch(chatChange.answered({lines}));
    tell({lines: chat.state.lines});
    // a line that came while Lichess was asked may be in its answer or not, and nothing tells the two apart
    if (isOutdated) asks();
  };

  const refused = (why: WhyNotWhole | 'withheld'): void => {
    if (whyLinesMissing.isOne(why)) {
      chat.dispatch(chatChange.refused({missing: why}));
      return tell({lines: chat.state.lines, missing: why});
    }
    chat.dispatch(chatChange.refused());
    if (why === 'withheld') withheld();
  };

  const asks = (): void => {
    if (chat.state.isAsking) return chat.dispatch(chatChange.outdated());
    chat.dispatch(chatChange.asked());
    reads(leaving).onSuccess(unlessLeft(answered)).onFailure(unlessLeft(refused));
  };

  return {
    opened: shown => {
      chat.dispatch(chatChange.keptWhileWaiting({lines: shown}));
      asks();
    },
    hears: said => {
      chat.dispatch(chatChange.heard({said}));
      if (chat.state.isAsking || not(chat.state.isWhole)) asks();
      const {lines, heardWhileAsking, missing, isWithheld, isAsking} = chat.state;
      if (not(isWithheld)) tell({lines: [...lines, ...heardWhileAsking], missing, isAwaited: isAsking});
    }
  };
};
