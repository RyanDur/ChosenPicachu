import {maybe} from '@ryandur/sand';
import {friendChanges, profile, usersSelectors, useUsersSelector} from '@components/roster';

export const useFriendsReport = (userId: string): string => {
  const report = useUsersSelector(usersSelectors.friendsReportOf(userId));
  const user = useUsersSelector(usersSelectors.withId(userId));
  const friend = useUsersSelector(state =>
    report.mBind(({friendId}) => usersSelectors.withId(friendId)(state)));
  return report.and(user)
    .mBind(([friendChange, {friends}]) => maybe(friendChange, asked => friendChanges.reached(friends, asked)))
    .and(friend)
    .map(([friendChange, friendFound]) => friendChanges.told(profile.fullName(friendFound), friendChange))
    .orElse('');
};
