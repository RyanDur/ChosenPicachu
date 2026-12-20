import {maybe, Maybe, not} from '@ryandur/sand';
import * as schema from 'schemawax';
import {keptJson} from '../keptJson';
import {Move, Side} from '../model';
import {uciMoves} from './uciMoves';

export type Opponents = {readonly side: Side; readonly level: number};

export type Standing = {readonly moves: readonly Move[]; readonly over: boolean};

const state = schema.object({required: {moves: schema.string, status: schema.string}});

// Lichess's server leaves out the computer's id and name, though its documents say every player has both
const seat = schema.object({optional: {aiLevel: schema.number}});

const full = schema.object({
  required: {type: schema.literal('gameFull'), initialFen: schema.literal('startpos'), white: seat, black: seat, state}
});

const next = schema.object({
  required: {type: schema.literal('gameState'), moves: schema.string, status: schema.string}
});

const stillPlayed: readonly string[] = ['created', 'started'];

const standing = ({moves, status}: {moves: string; status: string}): Maybe<Standing> =>
  uciMoves.readFrom(moves).map((read): Standing => ({moves: read, over: not(stillPlayed.includes(status))}));

const opponents = ({white, black}: {white: {aiLevel?: number}; black: {aiLevel?: number}}): Maybe<Opponents> =>
  maybe(black.aiLevel).map((level): Opponents => ({side: 'white', level}))
    .or(() => maybe(white.aiLevel).map((level): Opponents => ({side: 'black', level})));

const isFirst = (line: string): boolean => line.includes('"gameFull"');

const firstIn = (line: string): Maybe<Opponents & Standing> => keptJson.readBy(full)(line)
  .mBind(game => opponents(game).and(standing(game.state)))
  .map(([playing, stands]) => ({...playing, ...stands}));

const nextIn = (line: string): Maybe<Standing> => keptJson.readBy(next)(line).mBind(standing);

export const gameLines = {isFirst, firstIn, nextIn};
