import {has, is, maybe, not, Result} from '@ryandur/sand';
import {reducers, store} from '@components/store';
import {ChatChange, chatChange} from './chatChange';
import {gameChat, LearnedLine, NamedLine} from './gameChat';
import {MissingLinesReason} from './missingLinesReason';
import {ReadFailure} from '../readFailure';

export type ChatReadFailure = ReadFailure | 'signedOut';

export type ChatNews = {
  readonly lines: readonly LearnedLine[];
  readonly missing?: MissingLinesReason;
  readonly isAwaited?: boolean;
};

type ChatSubscription = {
  readonly reads: (leaving: AbortSignal) => Result.Async<readonly NamedLine[], ChatReadFailure | 'withheld'>;
  readonly tell: (news: ChatNews) => void;
  readonly withheld: () => void;
  readonly leaving: AbortSignal;
};

type FollowedChat = {
  readonly opened: (shown: readonly LearnedLine[]) => void;
  readonly hears: (line: NamedLine) => void;
};

type ChatTranscript = {
  readonly lines: readonly LearnedLine[];
  readonly heardMeanwhile: readonly LearnedLine[];
  readonly nextOrder: number;
  readonly isAsking: boolean;
  readonly isOutdated: boolean;
  readonly isWhole: boolean;
  readonly isWithheld: boolean;
  readonly missing?: MissingLinesReason;
};

const initial: ChatTranscript = {
  lines: [], heardMeanwhile: [], nextOrder: 0, isAsking: false, isOutdated: false, isWhole: false, isWithheld: false
};

type LineMatch = {
  readonly lines: readonly LearnedLine[];
  readonly unmatched: readonly LearnedLine[];
  readonly nextOrder: number;
};

const matchedWith = (transcript: ChatTranscript, answer: readonly NamedLine[]): LineMatch => answer.reduce(
  ({lines, unmatched, nextOrder}: LineMatch, line): LineMatch =>
    maybe(unmatched.find(shown => gameChat.isSame(shown, line))).either(
      (shown): LineMatch =>
        ({lines: [...lines, shown], unmatched: unmatched.filter(other => other !== shown), nextOrder}),
      (): LineMatch => ({lines: [...lines, {...line, orderLearned: nextOrder}], unmatched, nextOrder: nextOrder + 1})
    ),
  {lines: [], unmatched: [...transcript.lines, ...transcript.heardMeanwhile], nextOrder: transcript.nextOrder}
);

const nextFreeOrder = (lines: readonly LearnedLine[], nextOrder: number): number =>
  Math.max(nextOrder, ...lines.map(({orderLearned}) => orderLearned + 1));

const reduce = reducers.from<ChatTranscript, ChatChange>({
  asked: (transcript): ChatTranscript => ({...transcript, isAsking: true, isOutdated: false}),
  outdated: (transcript): ChatTranscript => ({...transcript, isOutdated: true}),
  heard: (transcript, {line}): ChatTranscript => {
    const heard: LearnedLine = {...line, orderLearned: transcript.nextOrder};
    const nextOrder = transcript.nextOrder + 1;
    return transcript.isAsking
      ? {...transcript, heardMeanwhile: [...transcript.heardMeanwhile, heard], nextOrder}
      : {...transcript, lines: [...transcript.lines, heard], nextOrder};
  },
  answered: (transcript, {lines}): ChatTranscript => {
    const {lines: answered, unmatched, nextOrder} = matchedWith(transcript, lines);
    return {
      ...initial,
      isWhole: true,
      nextOrder,
      lines: [...answered, ...unmatched.filter(line => transcript.heardMeanwhile.includes(line))]
    };
  },
  refused: (transcript, {missing}): ChatTranscript => ({
    ...initial,
    lines: [...transcript.lines, ...transcript.heardMeanwhile],
    nextOrder: transcript.nextOrder,
    missing,
    isWithheld: not(has(missing))
  }),
  shownLinesKept: (transcript, {lines}): ChatTranscript =>
    is(transcript.lines.length || transcript.heardMeanwhile.length)
      ? transcript
      : {...transcript, lines, nextOrder: nextFreeOrder(lines, transcript.nextOrder)}
});

export const followedChat = ({reads, tell, withheld, leaving}: ChatSubscription): FollowedChat => {
  const transcript = store<ChatTranscript, ChatChange>({slice: {initial, reduce}});

  const unlessLeft = <T>(goesOn: (heard: T) => void) => (heard: T): void => {
    if (not(leaving.aborted)) goesOn(heard);
  };

  const answered = (lines: readonly NamedLine[]): void => {
    const {isOutdated} = transcript.state;
    transcript.dispatch(chatChange.answered({lines}));
    tell({lines: transcript.state.lines});
    // a line that came while Lichess was asked may be in its answer or not, and nothing tells the two apart
    if (isOutdated) asks();
  };

  const linesMissing = (missing: MissingLinesReason): void => {
    transcript.dispatch(chatChange.refused({missing}));
    tell({lines: transcript.state.lines, missing});
  };

  const chatClosed = (): void => transcript.dispatch(chatChange.refused());

  const refusals: Readonly<Record<ChatReadFailure | 'withheld', () => void>> = {
    busy: () => linesMissing('busy'),
    silent: () => linesMissing('silent'),
    unreadable: () => linesMissing('unreadable'),
    signInEnded: chatClosed,
    signedOut: chatClosed,
    withheld: () => {
      chatClosed();
      withheld();
    }
  };

  const refused = (why: ChatReadFailure | 'withheld'): void => refusals[why]();

  const asks = (): void => {
    if (transcript.state.isAsking) return transcript.dispatch(chatChange.outdated());
    transcript.dispatch(chatChange.asked());
    reads(leaving).onSuccess(unlessLeft(answered)).onFailure(unlessLeft(refused));
  };

  return {
    opened: shown => {
      transcript.dispatch(chatChange.shownLinesKept({lines: shown}));
      asks();
    },
    hears: line => {
      transcript.dispatch(chatChange.heard({line}));
      if (transcript.state.isAsking || not(transcript.state.isWhole)) asks();
      const {lines, heardMeanwhile, missing, isWithheld, isAsking} = transcript.state;
      if (not(isWithheld)) tell({lines: [...lines, ...heardMeanwhile], missing, isAwaited: isAsking});
    }
  };
};
