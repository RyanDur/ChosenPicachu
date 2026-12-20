import {FC, useId} from 'react';
import {has} from '@ryandur/sand';
import {ApprovalQuestion} from '../lichess';
import {FriendPageLinks} from './FriendPageLinks';
import {FriendsTable} from './FriendsTable';
import {useFriends} from './useFriends';
import './Friends.css';

export const Friends: FC = () => {
  const headingId = useId();
  const {needsApproval, said, opened} = useFriends();
  return <section className="chess-friends" aria-labelledby={headingId}>
    <section className="friends-card card rounded-corners lifted">
      <h3 className="serif sub-title bold" id={headingId}>Who you follow</h3>
      {needsApproval
        ? <ApprovalQuestion>Lichess has not told this site who you follow. Continue to Lichess, and it asks you whether
          this site may read that.</ApprovalQuestion>
        : <>
          <output className={has(said) ? 'paragraph' : 'off-screen'}>{said}</output>
          {has(opened.shown) && <>
            <FriendsTable headedBy={headingId}/>
            <section className="friends-foot club-ruled-above">
              <output className="caption">{opened.said}</output>
              <FriendPageLinks/>
            </section>
          </>}
        </>}
    </section>
  </section>;
};
