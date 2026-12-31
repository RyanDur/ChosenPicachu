import {ChangeEvent, FC} from 'react';
import {has, Maybe, maybe, not} from '@ryandur/sand';
import {
  FriendChange, friendChanges, profile, User, usersActions, usersSelectors, useUsersDispatch, useUsersSelector, useUser
} from '@components/roster';
import {usePageTime} from '@page/pageTime';
import cancelIcon from '../../../../assets/icons/cancel.svg?url';
import './FriendsList.css';

const toldFor = (user: User, users: readonly User[], report: Maybe<FriendChange>): string =>
  report
    .mBind(friendChange => maybe(friendChange, asked => friendChanges.reached(user.friends, asked)))
    .mBind(friendChange => maybe(users.find(({id}) => id === friendChange.friendId))
      .map(friend => friendChanges.told(profile.fullName(friend), friendChange)))
    .orElse('');

export const FriendsList: FC<{userId: string}> = ({userId}) => {
  const dispatch = useUsersDispatch();
  const users = useUsersSelector(usersSelectors.arranged(usePageTime().today()));
  const report = useUsersSelector(usersSelectors.friendsReportOf(userId));

  return useUser(userId).whenFound(user => {
    const friends = user.friends
      .flatMap(friendId => users.filter(({id}) => id === friendId));
    const potentialFriends = users
      .filter(candidate => candidate.id !== user.id)
      .filter(candidate => not(user.friends.includes(candidate.id)));

    const add = (event: ChangeEvent<HTMLSelectElement>) =>
      dispatch(usersActions.friendAdded({userId: user.id, friendId: event.currentTarget.value}));

    return <fieldset className="friends-list shrinkable">
      <legend className="off-screen">friends of {profile.fullName(user)}</legend>
      <ul className="friends" aria-label="friends">{friends.map(friend =>
        <li className="friend warmed" key={friend.id}>
          <span className="ellipsis">{profile.fullName(friend)}</span>
          <button className="remove borderless unfilled" type="button"
            onClick={() => dispatch(usersActions.friendRemoved({userId: user.id, friendId: friend.id}))}>
            <img className="icon" src={cancelIcon} width="24" height="24"
              alt={`remove ${profile.fullName(friend)}`}/>
          </button>
        </li>
      )}</ul>
      {has(potentialFriends) &&
        <select className="select-friend ellipsis bare rounded-corners lifted pressable" value=""
          aria-label="Add a friend" onChange={add}>{[
            <option key="placeholder" value="" disabled hidden>Add a Friend</option>,
            ...potentialFriends.map(potentialFriend =>
              <option key={potentialFriend.id} value={potentialFriend.id}>{
                profile.fullName(potentialFriend)
              }</option>)
          ]}</select>}
      <output className="off-screen" aria-label="friends report">{toldFor(user, users, report)}</output>
    </fieldset>;
  });
};
