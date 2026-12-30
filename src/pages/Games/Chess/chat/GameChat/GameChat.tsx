import {FC} from 'react';
import {has, is, maybe, not} from '@ryandur/sand';
import {classes} from '@components';
import {Chat, MissingLinesReason} from '@components/lichess/followedGame';
import {useGameFocus} from '../../game/gameFocus';
import {ChatForm} from './ChatForm';
import {useGameChat} from '../useGameChat';
import './GameChat.css';

const missingSaid: Record<MissingLinesReason, string> = {
  busy: 'Lichess is busy, so earlier lines may be missing.',
  silent: 'Lichess did not answer, so earlier lines may be missing.',
  unreadable: 'Lichess sent something unreadable, so earlier lines may be missing.'
};

type Speaker = Chat['lines'][number]['by'];

const speakerLook: Record<Speaker, string> = {
  player: 'by-the-player club-marked',
  opponent: 'club-grounded slightly-rounded'
};

const nameOf: Record<Speaker, (opponent: string) => string> = {
  player: () => 'you',
  opponent: opponent => opponent
};

const elsewhere = 'New lines arrive in the other tab where this game is open.';

export const GameChat: FC = () => {
  const {hasField, isFollowedInAnotherTab, whenItCanBeRead} = useGameChat();
  const {chatHeading} = useGameFocus();
  return whenItCanBeRead(({opponent, lines, missing, isNotReadYet}) =>
    <section className="game-chat card club-outlined rounded-corners" aria-labelledby="chess-chat-name">
      <h3 ref={chatHeading.keeps} id="chess-chat-name" className="serif-heading" tabIndex={-1}>Chat</h3>
      <output className={isFollowedInAnotherTab ? 'paragraph muted-ink' : 'off-screen'}>
        {isFollowedInAnotherTab ? elsewhere : ''}
      </output>
      <output className={has(missing) ? 'paragraph muted-ink' : 'off-screen'}>
        {maybe(missing).map(why => missingSaid[why]).orElse('')}
      </output>
      <section role="log" aria-label={`Chat with ${opponent}`} tabIndex={0}
        className="chat-log club-outlined focus-ringed">
        {not(lines.length || has(missing) || isNotReadYet) && <p className="paragraph muted-ink">Nothing said yet.</p>}
        {is(lines.length) && <ol className="chat-lines">{lines.map(({by, text, orderLearned}) =>
          <li key={orderLearned} className={classes.of('chat-line', speakerLook[by])}>
            <p className="caption bold ink">{nameOf[by](opponent)}</p>
            <p className="paragraph">{text}</p>
          </li>)}</ol>}
      </section>
      {hasField && <ChatForm/>}
    </section>);
};
