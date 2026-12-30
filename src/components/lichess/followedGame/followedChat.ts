import {has, is, maybe, not, Result} from '@ryandur/sand';
import {reducers, store} from '@components/store';
import {ChatChange, chatChange} from './chatChange';
import {gameChat, NumberedLine, NamedLine} from './gameChat';
import {missingLinesReason, MissingLinesReason} from './missingLinesReason';
import {ReadFailure} from '../readFailure';

export type ChatReadFailure = ReadFailure | 'signedOut';

export type ChatNews = {
  readonly lines: readonly NumberedLine[];
  readonly missing?: MissingLinesReason;
  readonly isAwaited?: boolean;
};

type ChatHandlers = {
  readonly reads: (leaving: AbortSignal) => Result.Async<readonly NamedLine[], ChatReadFailure | 'withheld'>;
  readonly tell: (news: ChatNews) => void;
  readonly withheld: () => void;
  readonly leaving: AbortSignal;
};

type FollowedChat = {
  readonly opened: (shown: readonly NumberedLine[]) => void;
  readonly hears: (line: NamedLine) => void;
};

type Chat = {
  readonly lines: readonly NumberedLine[];
  readonly heardWhileAsking: readonly NumberedLine[];
  readonly nextNumber: number;
  readonly isAsking: boolean;
  readonly isOutdated: boolean;
  readonly isWhole: boolean;
  readonly isWithheld: boolean;
  readonly missing?: MissingLinesReason;
};

const initial: Chat = {
  lines: [], heardWhileAsking: [], nextNumber: 0, isAsking: false, isOutdated: false, isWhole: false, isWithheld: false
};

type LineMatch = {
  readonly lines: readonly NumberedLine[];
  readonly unmatched: readonly NumberedLine[];
  readonly nextNumber: number;
};

const matchedWith = (chat: Chat, answer: readonly NamedLine[]): LineMatch => answer.reduce(
  ({lines, unmatched, nextNumber}: LineMatch, line): LineMatch =>
    maybe(unmatched.find(shown => gameChat.isSame(shown, line))).either(
      (shown): LineMatch =>
        ({lines: [...lines, shown], unmatched: unmatched.filter(other => other !== shown), nextNumber}),
      (): LineMatch => ({lines: [...lines, {...line, number: nextNumber}], unmatched, nextNumber: nextNumber + 1})
    ),
  {lines: [], unmatched: [...chat.lines, ...chat.heardWhileAsking], nextNumber: chat.nextNumber}
);

const afterTheLast = (lines: readonly NumberedLine[], nextNumber: number): number =>
  Math.max(nextNumber, ...lines.map(({number}) => number + 1));

const reduce = reducers.from<Chat, ChatChange>({
  asked: (chat): Chat => ({...chat, isAsking: true, isOutdated: false}),
  outdated: (chat): Chat => ({...chat, isOutdated: true}),
  heard: (chat, {line}): Chat => {
    const heard: NumberedLine = {...line, number: chat.nextNumber};
    const nextNumber = chat.nextNumber + 1;
    return chat.isAsking
      ? {...chat, heardWhileAsking: [...chat.heardWhileAsking, heard], nextNumber}
      : {...chat, lines: [...chat.lines, heard], nextNumber};
  },
  answered: (chat, {lines}): Chat => {
    const {lines: answered, unmatched, nextNumber} = matchedWith(chat, lines);
    return {
      ...initial,
      isWhole: true,
      nextNumber,
      lines: [...answered, ...unmatched.filter(line => chat.heardWhileAsking.includes(line))]
    };
  },
  refused: (chat, {missing}): Chat => ({
    ...initial,
    lines: [...chat.lines, ...chat.heardWhileAsking],
    nextNumber: chat.nextNumber,
    missing,
    isWithheld: not(has(missing))
  }),
  keptWhileWaiting: (chat, {lines}): Chat => is(chat.lines.length || chat.heardWhileAsking.length)
    ? chat
    : {...chat, lines, nextNumber: afterTheLast(lines, chat.nextNumber)}
});

export const followedChat = ({reads, tell, withheld, leaving}: ChatHandlers): FollowedChat => {
  const chat = store<Chat, ChatChange>({slice: {initial, reduce}});

  const unlessLeft = <T>(goesOn: (heard: T) => void) => (heard: T): void => {
    if (not(leaving.aborted)) goesOn(heard);
  };

  const answered = (lines: readonly NamedLine[]): void => {
    const {isOutdated} = chat.state;
    chat.dispatch(chatChange.answered({lines}));
    tell({lines: chat.state.lines});
    // a line that came while Lichess was asked may be in its answer or not, and nothing tells the two apart
    if (isOutdated) asks();
  };

  const refused = (why: ChatReadFailure | 'withheld'): void => {
    if (missingLinesReason.isOne(why)) {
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
    hears: line => {
      chat.dispatch(chatChange.heard({line}));
      if (chat.state.isAsking || not(chat.state.isWhole)) asks();
      const {lines, heardWhileAsking, missing, isWithheld, isAsking} = chat.state;
      if (not(isWithheld)) tell({lines: [...lines, ...heardWhileAsking], missing, isAwaited: isAsking});
    }
  };
};
