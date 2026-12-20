import {FC} from 'react';
import {Paths} from '@navigation';
import {Tabs} from '@navigation/Tabs';
import {chessPlaces} from './chessPlaces';
import {useFriendsAsked} from './friends';
import {usePlayer} from './lichess';

const leaving = [...chessPlaces.tabNames, ...chessPlaces.gameNames];

const tabs = [
  {display: 'Games', param: 'games', to: Paths.games, leaving},
  {display: 'Friends', param: 'friends', to: chessPlaces.friends(), leaving}
];

export const ClubTabs: FC = () => {
  const {whenSignedIn} = usePlayer();
  const {isShown} = useFriendsAsked();
  return whenSignedIn(() => <Tabs label="Chess club" current={isShown ? 'friends' : 'games'} tabs={tabs}/>);
};
