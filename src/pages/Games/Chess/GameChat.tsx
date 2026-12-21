import {FC} from 'react';
import {has, is, maybe, not} from '@ryandur/sand';
import {classes} from '@components';
import {WhyLinesMissing} from './lichess';
import {useGameChat} from './useGameChat';
import './GameChat.css';

const missingSaid: Record<WhyLinesMissing, string> = {
  busy: 'Lichess is busy, so earlier lines may be missing.',
  silent: 'Lichess did not answer, so earlier lines may be missing.',
  unreadable: 'Lichess sent something unreadable, so earlier lines may be missing.'
};

const elsewhere = 'New lines arrive in the other tab where this game is open.';

export const GameChat: FC = () => {
  const {isFollowedInAnotherTab, whenItCanBeRead} = useGameChat();
  return whenItCanBeRead(({opponent, lines, missing}) =>
    <section className="game-chat card club-outlined rounded-corners" aria-labelledby="chess-chat-name">
      <h3 id="chess-chat-name" className="serif sub-title bold">Chat</h3>
      <output className={isFollowedInAnotherTab ? 'paragraph muted-ink' : 'off-screen'}>
        {isFollowedInAnotherTab ? elsewhere : ''}
      </output>
      <output className={has(missing) ? 'paragraph muted-ink' : 'off-screen'}>
        {maybe(missing).map(why => missingSaid[why]).orElse('')}
      </output>
      <section role="log" aria-label={`Chat with ${opponent}`} tabIndex={0}
        className="chat-log club-outlined focus-ringed">
        {not(lines.length) && not(has(missing)) && <p className="paragraph muted-ink">Nothing said yet.</p>}
        {is(lines.length) && <ol className="chat-lines">{lines.map(({by, text}, at) => {
          const isThePlayers = by === 'player';
          return <li key={at} className={classes.of('chat-line', isThePlayers
            ? 'by-the-player club-marked' : 'club-grounded slightly-rounded')}>
            <p className="caption bold ink">{isThePlayers ? 'you' : opponent}</p>
            <p className="paragraph">{text}</p>
          </li>;
        })}</ol>}
      </section>
    </section>);
};
