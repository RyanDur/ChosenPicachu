import {has} from '@ryandur/sand';
import {Players} from '../../useNewGame';

export type Against = 'computer' | 'friend' | 'someoneHere';

const twoPlayersWith = (friend: string): Against => has(friend.trim()) ? 'friend' : 'someoneHere';

const of = (players: Players, friend: string): Against => players === '1' ? 'computer' : twoPlayersWith(friend);

export const againstWhom = {of};
