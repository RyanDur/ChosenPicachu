import * as schema from 'schemawax';
import {Position} from '@components/chess';
import {Pairing} from '../pairing';
import {PlayerRequest} from '../playerRequest';

export type LichessGame = Pairing & {readonly id: string; readonly position: Position};

export type GameListRequest = PlayerRequest & {readonly name: string; readonly leaving: AbortSignal};

const mostAskedFor = '50';

const side = schema.literalUnion('white', 'black');

const standardChess = schema.literal('standard');

export const listedGame = {mostAskedFor, side, standardChess};
