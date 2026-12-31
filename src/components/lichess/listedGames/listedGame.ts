import {Maybe} from '@ryandur/sand';
import * as schema from 'schemawax';
import {Position} from '@components/chess';
import {Pairing} from '../pairing';
import {PlayerRequest} from '../playerRequest';

export type LichessGame = Pairing & {readonly id: string; readonly position: Position};

export type GameListRequest = PlayerRequest & {readonly name: string; readonly leaving: AbortSignal};

const mostAskedFor = '50';

const side = schema.literalUnion('white', 'black');

const standardChess = schema.literal('standard');

const readable = <T>(read: readonly Maybe<T>[]): readonly T[] =>
  read.flatMap(found => found.map((game): readonly T[] => [game]).orElse([]));

export const listedGame = {mostAskedFor, side, standardChess, readable};
