import {maybe, Maybe} from '@ryandur/sand';
import * as schema from 'schemawax';
import {TimeLeft} from '../clock';
import {keptJson} from '../keptJson';
import {game, Move, Side, ToldEnding} from '../model';
import {lichessClock} from './lichessClock';
import {opponents, Opponents} from './opponents';
import {reportedEnding} from './reportedEnding';
import {uciMoves} from './uciMoves';

export type Standing = {
  readonly moves: readonly Move[];
  readonly ending?: ToldEnding;
  readonly timeLeft?: TimeLeft;
};

type Told = {
  readonly moves: string;
  readonly status: string;
  readonly winner?: Side;
  readonly wtime?: number;
  readonly btime?: number;
};

const winner = schema.literalUnion('white', 'black');

const sometimesTold = {winner, wtime: schema.number, btime: schema.number};

const state = schema.object({required: {moves: schema.string, status: schema.string}, optional: sometimesTold});

const usualStart = 'startpos';

const standardChess = 'standard';

const full = schema.object({
  required: {
    type: schema.literal('gameFull'),
    variant: schema.object({required: {key: schema.literal(standardChess)}}),
    initialFen: schema.literal(usualStart),
    ...opponents.seats,
    state
  }
});

const setUp = schema.object({
  required: {variant: schema.object({required: {key: schema.string}}), initialFen: schema.string}
});

const seated = schema.object({required: opponents.seats});

const next = schema.object({
  required: {type: schema.literal('gameState'), moves: schema.string, status: schema.string},
  optional: sometimesTold
});

const timeLeftIn = ({wtime, btime}: Told): Maybe<TimeLeft> =>
  maybe(wtime).and(maybe(btime)).map(([white, black]) => ({white, black}));

const standing = ({moves, ...told}: Told): Maybe<Standing> => uciMoves.readFrom(moves).map((read): Standing => {
  const toMove = game.turn(game.comeBackTo({moves: read}));
  return {
    moves: read,
    ending: reportedEnding.from({...told, toMove}),
    timeLeft: timeLeftIn({moves, ...told}).orElse(undefined)
  };
});

const isFirst = (line: string): boolean => line.includes('"gameFull"');

const firstIn = (line: string): Maybe<Opponents & Standing> => keptJson.readBy(full)(line)
  .mBind(game => opponents.sittingIn(game).and(standing(game.state)))
  .map(([playing, stands]) => ({...playing, ...stands, clock: lichessClock.firstIn(line).orElse(undefined)}));

const isAgainstAPerson = (line: string): boolean => keptJson.readBy(seated)(line)
  .map(seats => opponents.sittingIn(seats).map(() => false).orElse(true))
  .orElse(false);

const isNotStandard = (line: string): boolean => keptJson.readBy(setUp)(line)
  .map(({variant, initialFen}) => variant.key !== standardChess || initialFen !== usualStart)
  .orElse(false);

type Unopened = 'againstAPerson' | 'notStandard' | 'unreadable';

const whyNotOpened = (line: string): Unopened => {
  if (isAgainstAPerson(line)) return 'againstAPerson';
  return isNotStandard(line) ? 'notStandard' : 'unreadable';
};

const nextIn = (line: string): Maybe<Standing> => keptJson.readBy(next)(line).mBind(standing);

export const gameLines = {isFirst, firstIn, whyNotOpened, nextIn};
