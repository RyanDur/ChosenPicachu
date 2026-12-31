import {has} from '@ryandur/sand';
import {PlayerCount} from '../../chessAddress';

const all = ['computer', 'friend', 'someoneHere'] as const;

export type OpponentChoice = typeof all[number];

const twoPlayersWith = (friend: string): OpponentChoice => has(friend.trim()) ? 'friend' : 'someoneHere';

const of = (players: PlayerCount, friend: string): OpponentChoice =>
  players === '1' ? 'computer' : twoPlayersWith(friend);

export const opponentChoice = {all, of};
