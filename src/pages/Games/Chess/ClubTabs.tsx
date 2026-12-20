import {FC} from 'react';
import {empty} from '@ryandur/sand';
import {Paths} from '@navigation';
import {Tabs} from '@navigation/Tabs';
import {chessPlaces} from './chessPlaces';
import {useFriendsAsked} from './friends';
import {usePlayer} from './lichess';
import {useWaiting, waiting} from './waiting';

const leaving = [...chessPlaces.tabNames, ...chessPlaces.gameNames];

const games = {display: 'Games', param: 'games', to: Paths.games, leaving};

const friends = {display: 'Friends', param: 'friends', to: chessPlaces.friends(), leaving};

export const ClubTabs: FC = () => {
  const {whenSignedIn} = usePlayer();
  const {isShown} = useFriendsAsked();
  const {held: {challenges}} = useWaiting();
  const count = challenges.length;
  const counted = empty(challenges) ? games : {...games, waiting: {count, said: waiting.counted(count)}};
  return whenSignedIn(() =>
    <Tabs label="Chess club" current={isShown ? 'friends' : 'games'} tabs={[counted, friends]}/>);
};
