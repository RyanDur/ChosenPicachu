import {FC} from 'react';
import {has} from '@ryandur/sand';
import {useGameFocus} from '../../game/gameFocus';
import {useGameChat} from '../useGameChat';
import {ChatForm} from './ChatForm';
import {ChatLog} from './ChatLog';
import './GameChat.css';

const elsewhere = 'New lines arrive in the other tab where this game is open.';

export const GameChat: FC = () => {
  const {hasField, isFollowedInAnotherTab, whenItCanBeRead} = useGameChat();
  const {chatHeading} = useGameFocus();
  return whenItCanBeRead(({missingSaid}) =>
    <section className="game-chat card club-outlined rounded-corners" aria-labelledby="chess-chat-name">
      <h3 ref={chatHeading.keeps} id="chess-chat-name" className="serif-heading" tabIndex={-1}>Chat</h3>
      <output className={isFollowedInAnotherTab ? 'paragraph muted-ink' : 'off-screen'}>
        {isFollowedInAnotherTab ? elsewhere : ''}
      </output>
      <output className={has(missingSaid) ? 'paragraph muted-ink' : 'off-screen'}>
        {missingSaid}
      </output>
      <ChatLog/>
      {hasField && <ChatForm/>}
    </section>);
};
