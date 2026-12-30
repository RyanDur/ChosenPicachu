import {has} from '@ryandur/sand';
import {PlayerCount} from '../../chessAddress';

export type OpponentChoice = 'computer' | 'friend' | 'someoneHere';

const twoPlayersWith = (friend: string): OpponentChoice => has(friend.trim()) ? 'friend' : 'someoneHere';

const of = (players: PlayerCount, friend: string): OpponentChoice =>
  players === '1' ? 'computer' : twoPlayersWith(friend);

export const opponentChoice = {of};
