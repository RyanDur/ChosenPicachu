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

type ChatProgress = {
  readonly lines: readonly NumberedLine[];
  readonly heardWhileAsking: readonly NumberedLine[];
  readonly nextNumber: number;
  readonly isAsking: boolean;
  readonly isOutdated: boolean;
  readonly isWhole: boolean;
  readonly isWithheld: boolean;
  readonly missing?: MissingLinesReason;
};

const initial: ChatProgress = {
  lines: [], heardWhileAsking: [], nextNumber: 0, isAsking: false, isOutdated: false, isWhole: false, isWithheld: false
};

type LineMatch = {
  readonly lines: readonly NumberedLine[];
  readonly unmatched: readonly NumberedLine[];
  readonly nextNumber: number;
};

const matchedWith = (progress: ChatProgress, answer: readonly NamedLine[]): LineMatch => answer.reduce(
  ({lines, unmatched, nextNumber}: LineMatch, line): LineMatch =>
    maybe(unmatched.find(shown => gameChat.isSame(shown, line))).either(
      (shown): LineMatch =>
        ({lines: [...lines, shown], unmatched: unmatched.filter(other => other !== shown), nextNumber}),
      (): LineMatch => ({lines: [...lines, {...line, number: nextNumber}], unmatched, nextNumber: nextNumber + 1})
    ),
  {lines: [], unmatched: [...progress.lines, ...progress.heardWhileAsking], nextNumber: progress.nextNumber}
);

const afterTheLast = (lines: readonly NumberedLine[], nextNumber: number): number =>
  Math.max(nextNumber, ...lines.map(({number}) => number + 1));

const reduce = reducers.from<ChatProgress, ChatChange>({
  asked: (progress): ChatProgress => ({...progress, isAsking: true, isOutdated: false}),
  outdated: (progress): ChatProgress => ({...progress, isOutdated: true}),
  heard: (progress, {line}): ChatProgress => {
    const heard: NumberedLine = {...line, number: progress.nextNumber};
    const nextNumber = progress.nextNumber + 1;
    return progress.isAsking
      ? {...progress, heardWhileAsking: [...progress.heardWhileAsking, heard], nextNumber}
      : {...progress, lines: [...progress.lines, heard], nextNumber};
  },
  answered: (progress, {lines}): ChatProgress => {
    const {lines: answered, unmatched, nextNumber} = matchedWith(progress, lines);
    return {
      ...initial,
      isWhole: true,
      nextNumber,
      lines: [...answered, ...unmatched.filter(line => progress.heardWhileAsking.includes(line))]
    };
  },
  refused: (progress, {missing}): ChatProgress => ({
    ...initial,
    lines: [...progress.lines, ...progress.heardWhileAsking],
    nextNumber: progress.nextNumber,
    missing,
    isWithheld: not(has(missing))
  }),
  keptWhileWaiting: (progress, {lines}): ChatProgress => is(progress.lines.length || progress.heardWhileAsking.length)
    ? progress
    : {...progress, lines, nextNumber: afterTheLast(lines, progress.nextNumber)}
});

export const followedChat = ({reads, tell, withheld, leaving}: ChatHandlers): FollowedChat => {
  const progress = store<ChatProgress, ChatChange>({slice: {initial, reduce}});

  const unlessLeft = <T>(goesOn: (heard: T) => void) => (heard: T): void => {
    if (not(leaving.aborted)) goesOn(heard);
  };

  const answered = (lines: readonly NamedLine[]): void => {
    const {isOutdated} = progress.state;
    progress.dispatch(chatChange.answered({lines}));
    tell({lines: progress.state.lines});
    // a line that came while Lichess was asked may be in its answer or not, and nothing tells the two apart
    if (isOutdated) asks();
  };

  const refused = (why: ChatReadFailure | 'withheld'): void => {
    if (missingLinesReason.isOne(why)) {
      progress.dispatch(chatChange.refused({missing: why}));
      return tell({lines: progress.state.lines, missing: why});
    }
    progress.dispatch(chatChange.refused());
    if (why === 'withheld') withheld();
  };

  const asks = (): void => {
    if (progress.state.isAsking) return progress.dispatch(chatChange.outdated());
    progress.dispatch(chatChange.asked());
    reads(leaving).onSuccess(unlessLeft(answered)).onFailure(unlessLeft(refused));
  };

  return {
    opened: shown => {
      progress.dispatch(chatChange.keptWhileWaiting({lines: shown}));
      asks();
    },
    hears: line => {
      progress.dispatch(chatChange.heard({line}));
      if (progress.state.isAsking || not(progress.state.isWhole)) asks();
      const {lines, heardWhileAsking, missing, isWithheld, isAsking} = progress.state;
      if (not(isWithheld)) tell({lines: [...lines, ...heardWhileAsking], missing, isAwaited: isAsking});
    }
  };
};
