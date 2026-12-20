import {maybe, Maybe} from '@ryandur/sand';
import * as schema from 'schemawax';
import {Clock, TimeLeft} from '../clock';
import {keptJson} from '../keptJson';
import {game, Move, Side, ToldEnding} from '../model';
import {lichessClock} from './lichessClock';
import {reportedEnding} from './reportedEnding';
import {uciMoves} from './uciMoves';

export type Opponents = {readonly side: Side; readonly level: number; readonly clock?: Clock};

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

// Lichess's server leaves out the computer's id and name, though its documents say every player has both
const seat = schema.object({optional: {aiLevel: schema.number}});

const full = schema.object({
  required: {type: schema.literal('gameFull'), initialFen: schema.literal('startpos'), white: seat, black: seat, state}
});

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

const opponents = ({white, black}: {white: {aiLevel?: number}; black: {aiLevel?: number}}): Maybe<Opponents> =>
  maybe(black.aiLevel).map((level): Opponents => ({side: 'white', level}))
    .or(() => maybe(white.aiLevel).map((level): Opponents => ({side: 'black', level})));

const isFirst = (line: string): boolean => line.includes('"gameFull"');

const firstIn = (line: string): Maybe<Opponents & Standing> => keptJson.readBy(full)(line)
  .mBind(game => opponents(game).and(standing(game.state)))
  .map(([playing, stands]) => ({...playing, ...stands, clock: lichessClock.firstIn(line).orElse(undefined)}));

const nextIn = (line: string): Maybe<Standing> => keptJson.readBy(next)(line).mBind(standing);

export const gameLines = {isFirst, firstIn, nextIn};
