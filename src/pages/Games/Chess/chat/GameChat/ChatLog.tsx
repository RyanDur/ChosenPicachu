import {FC} from 'react';
import {has, is, not} from '@ryandur/sand';
import {classes} from '@components';
import {Chat} from '@components/lichess/followedGame';
import {useGameChat} from '../useGameChat';

type Speaker = Chat['lines'][number]['by'];

const speakerLook: Record<Speaker, string> = {
  player: 'by-the-player club-marked',
  opponent: 'club-grounded slightly-rounded'
};

const nameOf: Record<Speaker, (opponent: string) => string> = {
  player: () => 'you',
  opponent: opponent => opponent
};

export const ChatLog: FC = () => {
  const {whenItCanBeRead} = useGameChat();
  return whenItCanBeRead(({opponent, lines, missingSaid, isNotReadYet}) =>
    <section role="log" aria-label={`Chat with ${opponent}`} tabIndex={0}
      className="chat-log club-outlined focus-ringed">
      {not(lines.length || has(missingSaid) || isNotReadYet) && <p className="paragraph muted-ink">Nothing said
        yet.</p>}
      {is(lines.length) && <ol className="chat-lines">{lines.map(({by, text, orderLearned}) =>
        <li key={orderLearned} className={classes.of('chat-line', speakerLook[by])}>
          <p className="caption bold ink">{nameOf[by](opponent)}</p>
          <p className="paragraph">{text}</p>
        </li>)}</ol>}
    </section>);
};
