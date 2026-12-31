import {FC} from 'react';
import {has, maybe} from '@ryandur/sand';
import {MissingLinesReason} from '@components/lichess/followedGame';
import {useGameFocus} from '../../game/gameFocus';
import {useGameChat} from '../useGameChat';
import {ChatForm} from './ChatForm';
import {ChatLog} from './ChatLog';
import './GameChat.css';

const missingSaid: Record<MissingLinesReason, string> = {
  busy: 'Lichess is busy, so earlier lines may be missing.',
  silent: 'Lichess did not answer, so earlier lines may be missing.',
  unreadable: 'Lichess sent something unreadable, so earlier lines may be missing.'
};

const elsewhere = 'New lines arrive in the other tab where this game is open.';

export const GameChat: FC = () => {
  const {hasField, isFollowedInAnotherTab, whenItCanBeRead} = useGameChat();
  const {chatHeading} = useGameFocus();
  return whenItCanBeRead(({missing}) =>
    <section className="game-chat card club-outlined rounded-corners" aria-labelledby="chess-chat-name">
      <h3 ref={chatHeading.keeps} id="chess-chat-name" className="serif-heading" tabIndex={-1}>Chat</h3>
      <output className={isFollowedInAnotherTab ? 'paragraph muted-ink' : 'off-screen'}>
        {isFollowedInAnotherTab ? elsewhere : ''}
      </output>
      <output className={has(missing) ? 'paragraph muted-ink' : 'off-screen'}>
        {maybe(missing).map(why => missingSaid[why]).orElse('')}
      </output>
      <ChatLog/>
      {hasField && <ChatForm/>}
    </section>);
};
