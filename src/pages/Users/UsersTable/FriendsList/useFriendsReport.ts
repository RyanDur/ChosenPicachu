import {maybe} from '@ryandur/sand';
import {friendChanges, profile, usersSelectors, useUsersSelector} from '@components/roster';

export const useFriendsReport = (userId: string): string => {
  const report = useUsersSelector(usersSelectors.friendsReportOf(userId));
  const user = useUsersSelector(usersSelectors.withId(userId));
  const friend = useUsersSelector(usersSelectors.withId(report.map(({friendId}) => friendId).orElse(undefined)));
  return report.and(user)
    .mBind(([friendChange, {friends}]) => maybe(friendChange, asked => friendChanges.reached(friends, asked)))
    .and(friend)
    .map(([friendChange, friendFound]) => friendChanges.told(profile.fullName(friendFound), friendChange))
    .orElse('');
};
