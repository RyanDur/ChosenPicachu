import {FC, useId} from 'react';
import {has} from '@ryandur/sand';
import {ApprovalQuestion} from '../lichess';
import {FriendPageLinks} from './FriendPageLinks';
import {FriendSearch} from './FriendSearch';
import {FriendsTable} from './FriendsTable';
import {useFriends} from './useFriends';
import {useFriendSearch} from './useFriendSearch';
import './Friends.css';

export const Friends: FC = () => {
  const headingId = useId();
  const searchSaidId = useId();
  const {needsApproval, isListed, said, opened, found} = useFriends();
  const search = useFriendSearch();
  return <section className="chess-friends">
    <section className="friends-card card rounded-corners lifted">
      <section className="friends-top">
        <h3 className="serif sub-title bold" id={headingId}>Who you follow</h3>
        {isListed && <FriendSearch key={search.timesFollowed} describedBy={searchSaidId}/>}
      </section>
      {needsApproval
        ? <ApprovalQuestion>Lichess has not told this site who you follow. Continue to Lichess, and it asks you whether
          this site may read that, and follow players for you.</ApprovalQuestion>
        : <>
          <output className={has(said) ? 'paragraph' : 'off-screen'}>{said}</output>
          <output id={searchSaidId} className={has(search.said) ? 'caption' : 'off-screen'}>{search.said}</output>
          {search.needsApproval && <ApprovalQuestion/>}
          {(has(opened.shown) || has(found)) && <FriendsTable headedBy={headingId}/>}
          {has(opened.shown) && <section className="friends-foot club-ruled-above">
            <output className="caption">{opened.said}</output>
            <FriendPageLinks/>
          </section>}
        </>}
    </section>
  </section>;
};
