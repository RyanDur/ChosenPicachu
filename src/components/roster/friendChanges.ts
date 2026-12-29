import {not} from '@ryandur/sand';
export type FriendChange = {
  readonly change: 'added' | 'removed';
  readonly friendId: string;
};

type FriendChanges = {
  told: (friendName: string, friendChange: FriendChange) => string;
  reached: (friendIds: readonly string[], friendChange: FriendChange) => boolean;
};

export const friendChanges: FriendChanges = {
  told: (friendName, {change}) => `${friendName} ${change}.`,
  reached: (friendIds, {change, friendId}) =>
    change === 'removed' ? not(friendIds.includes(friendId)) : friendIds.includes(friendId)
};
