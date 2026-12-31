import {maybe, Maybe, nothing, some} from '@ryandur/sand';
import * as schema from 'schemawax';
import {jsonText} from '@transport';
import {TimeLeft} from '@components/chess/clock';
import {Move} from '@components/chess';
import {ToldEnding} from '@components/chess/rules';
import {game} from '@components/chess/game';
import {Side} from '@components/chess/pieces';
import {lichessClock} from '../clocks';
import {pairing, Pairing} from '../pairing';
import {reportedEnding} from '../reportedEnding';
import {uciMoves} from '../uciMoves';

export type Standing = {
  readonly moves: readonly Move[];
  readonly ending?: ToldEnding;
  readonly timeLeft?: TimeLeft;
  readonly drawOfferedBy?: Side;
};

type LichessGameState = {
  readonly moves: string;
  readonly status: string;
  readonly winner?: Side;
  readonly wtime?: number;
  readonly btime?: number;
  readonly wdraw?: boolean;
  readonly bdraw?: boolean;
};

const winner = schema.literalUnion('white', 'black');

const sometimesTold = {
  winner, wtime: schema.number, btime: schema.number, wdraw: schema.boolean, bdraw: schema.boolean
};

const state = schema.object({required: {moves: schema.string, status: schema.string}, optional: sometimesTold});

const standardChess = 'standard';

const first = schema.object({required: {type: schema.literal('gameFull')}});

const full = schema.object({
  required: {
    type: schema.literal('gameFull'),
    variant: schema.object({required: {key: schema.literal(standardChess)}}),
    ...pairing.seats,
    state
  }
});

const setUp = schema.object({required: {variant: schema.object({required: {key: schema.string}})}});

const next = schema.object({
  required: {type: schema.literal('gameState'), moves: schema.string, status: schema.string},
  optional: sometimesTold
});

// Lichess tells a declined draw only in the game's chat, in its own name and always in English
const said = schema.object({
  required: {type: schema.literal('chatLine'), username: schema.literal('lichess'), text: schema.string}
});

const timeLeftIn = ({wtime, btime}: LichessGameState): Maybe<TimeLeft> =>
  maybe(wtime).and(maybe(btime)).map(([white, black]) => ({white, black}));

const drawOfferIn = ({wdraw, bdraw}: LichessGameState): Maybe<Side> => {
  if (wdraw === true) return some<Side>('white');
  return bdraw === true ? some<Side>('black') : nothing();
};

const standing = (
  {moves, ...told}: LichessGameState
): Maybe<Standing> => uciMoves.readFrom(moves).map((read): Standing => {
  const toMove = game.turn(game.comeBackTo({moves: read}));
  return {
    moves: read,
    ending: reportedEnding.from({...told, toMove}),
    timeLeft: timeLeftIn({moves, ...told}).orElse(undefined),
    drawOfferedBy: drawOfferIn({moves, ...told}).orElse(undefined)
  };
});

const isFirst = (line: string): boolean => jsonText.readBy(first)(line).map(() => true).orElse(false);

const firstIn = (line: string, player: string): Maybe<Pairing & Standing> => jsonText.readBy(full)(line)
  .mBind(game => pairing.sittingIn(game, player).and(standing(game.state)))
  .map(([playing, stands]) => ({...playing, ...stands, clock: lichessClock.firstIn(line).orElse(undefined)}));

const isNotStandard = (line: string): boolean => jsonText.readBy(setUp)(line)
  .map(({variant}) => variant.key !== standardChess)
  .orElse(false);

const isBetweenOthers = (line: string, player: string): boolean => jsonText.readBy(full)(line)
  .map(game => pairing.sittingIn(game, player).map(() => false).orElse(true))
  .orElse(false);

type UnopenedReason = 'notStandard' | 'notFound' | 'unreadable';

const unopenedReason = (line: string, player: string): UnopenedReason => {
  if (isNotStandard(line)) return 'notStandard';
  return isBetweenOthers(line, player) ? 'notFound' : 'unreadable';
};

const nextIn = (line: string): Maybe<Standing> => jsonText.readBy(next)(line).mBind(standing);

const declining = new Map<string, Side>([['White declines draw', 'white'], ['Black declines draw', 'black']]);

const decliningSide = (line: string): Maybe<Side> =>
  jsonText.readBy(said)(line).mBind(({text}) => maybe(declining.get(text)));

export const gameLines = {isFirst, firstIn, unopenedReason, nextIn, decliningSide};
