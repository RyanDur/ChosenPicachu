import {maybe, Maybe} from '@ryandur/sand';
import * as schema from 'schemawax';
import {unions} from '@components/unions';
import {jsonText} from '@transport';
import {TimeLeft} from '@components/chess/clock';
import {Square, squares} from '@components/chess';
import {Game} from '@components/chess/game';
import type {Opponent} from '@components/lichess';
import {GameKind} from '../gameKind';

export type PlayedGame = GameKind & Pick<Game, 'moves' | 'ending'> & {
  readonly id: string;
  readonly lastPlayed: number;
  readonly timeLeft?: TimeLeft;
};

export type KeptGame = PlayedGame & {readonly owner?: string};

type LocalGame = Extract<KeptGame, {type: 'local'}>;

type OnlineGame = Extract<KeptGame, {type: 'online'}>;

const noSquare = (named: string): never => {
  throw new schema.DecoderError(`No board has a square ${named}`);
};

const square = schema.string.andThen((named): Square =>
  maybe(squares.inOrder.find(each => each === named)).either(found => found, () => noSquare(named)));

const move = schema.object({
  required: {from: square, to: square},
  optional: {becomes: schema.literalUnion('queen', 'rook', 'bishop', 'knight')}
});

const side = schema.literalUnion('white', 'black');

const ending = schema.oneOf(
  schema.object({required: {type: schema.literal('resigned'), side}}),
  schema.object({required: {type: schema.literal('drawn')}}),
  schema.object({required: {type: schema.literal('drawClaimed')}}),
  schema.object({required: {type: schema.literal('checkmated'), side}}),
  schema.object({required: {type: schema.literal('stalemated')}}),
  schema.object({required: {type: schema.literal('ranOutOfTime'), side, isDrawn: schema.boolean}}),
  schema.object({required: {type: schema.literal('drawnWithNoReason')}}),
  schema.object({required: {type: schema.literal('drawnWithoutAgreement')}}),
  schema.object({required: {type: schema.literal('calledOff')}}),
  schema.object({required: {type: schema.literal('over')}, optional: {winner: side}})
);

const played = {lastPlayed: schema.number, moves: schema.array(move)};

const clock = schema.oneOf(
  schema.object({required: {
    type: schema.literal('wholeGame'),
    amount: schema.number,
    unit: schema.literalUnion('seconds', 'minutes', 'hours'),
    secondsAdded: schema.number
  }}),
  schema.object({required: {type: schema.literal('eachMove'), days: schema.number}})
);

const timeLeft = schema.object({required: {white: schema.number, black: schema.number}});

const leftOut = {ending, clock, timeLeft, owner: schema.string};

type UnkeyedGame = Omit<LocalGame, 'id'> | Omit<OnlineGame, 'id'>;

// schemawax reads the fields in this order, so a game of another kind is refused before its moves are read
const computerGameSchema = schema.object({
  required: {type: schema.literal('computer'), ...played, level: schema.number, side}, optional: leftOut
}).andThen(({type, level, ...online}): UnkeyedGame => ({...online, type: 'online', opponent: {type, level}}));

const personGameSchema = schema.object({
  required: {type: schema.literal('person'), ...played, side}, optional: {...leftOut, name: schema.string}
}).andThen(({type, name, ...online}): UnkeyedGame => ({...online, type: 'online', opponent: {type, name}}));

// games kept before there were kinds say none, and were all local
const onThisScreen = schema.object({required: played, optional: {...leftOut, type: schema.literal('local')}})
  .andThen((local): UnkeyedGame => ({...local, type: 'local'}));

const written = schema.oneOf(computerGameSchema, personGameSchema, onThisScreen);

const fromText = (id: string, text: string): Maybe<KeptGame> =>
  jsonText.readBy(written)(text).map((game): KeptGame => ({...game, id}));

type WrittenGame = Omit<LocalGame, 'id'> | Omit<OnlineGame, 'id' | 'type' | 'opponent'> & Opponent;

const writtenFor = (game: UnkeyedGame): WrittenGame =>
  unions.caseOf(game, {
    local: (local): WrittenGame => local,
    online: ({opponent, ...online}): WrittenGame => ({...online, ...opponent})
  });

const textOf = ({id, ...game}: KeptGame): string => JSON.stringify(writtenFor(game));

export const keptGame = {fromText, textOf};
