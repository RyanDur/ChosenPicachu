import {FC, useMemo, useState} from 'react';
import {has, is, maybe, not} from '@ryandur/sand';
import {classes} from '@components';
import {useTheLine} from './Context';
import {Chat, WhyLinesMissing} from './lichess';
import {logIsAtItsEnd} from './logIsAtItsEnd';
import {SayToOpponent} from './SayToOpponent';
import {TheLogsPlace} from './theLogsPlace';
import {useGameChat} from './useGameChat';
import {usePlaceInTheChat} from './usePlaceInTheChat';
import './GameChat.css';

const missingSaid: Record<WhyLinesMissing, string> = {
  busy: 'Lichess is busy, so earlier lines may be missing.',
  silent: 'Lichess did not answer, so earlier lines may be missing.',
  unreadable: 'Lichess sent something unreadable, so earlier lines may be missing.'
};

type Speaker = Chat['lines'][number]['by'];

const looksOf: Record<Speaker, string> = {
  player: 'by-the-player club-marked',
  opponent: 'club-grounded slightly-rounded'
};

const nameOf: Record<Speaker, (opponent: string) => string> = {
  player: () => 'you',
  opponent: opponent => opponent
};

const elsewhere = 'New lines arrive in the other tab where this game is open.';

type ChatRead = Chat & {
  readonly opponent: string;
  readonly hasAField: boolean;
  readonly isFollowedInAnotherTab: boolean;
};

const ReadableChat: FC<ChatRead> = ({opponent, lines, missing, isNotReadYet, hasAField, isFollowedInAnotherTab}) => {
  const {logFollowsTheLine, logStopsFollowing} = useTheLine();
  const [atItsEnd, logMoves] = useState(true);
  const whereTheLogIs = useMemo(() => ({atItsEnd}), [atItsEnd]);
  const place = usePlaceInTheChat(hasAField);
  return <TheLogsPlace.Provider value={whereTheLogIs}><section className="game-chat card club-outlined rounded-corners" aria-labelledby="chess-chat-name"
    {...place}>
    <h3 id="chess-chat-name" className="serif sub-title bold" tabIndex={-1}>Chat</h3>
    <output className={isFollowedInAnotherTab ? 'paragraph muted-ink' : 'off-screen'}>
      {isFollowedInAnotherTab ? elsewhere : ''}
    </output>
    <output className={has(missing) ? 'paragraph muted-ink' : 'off-screen'}>
      {maybe(missing).map(why => missingSaid[why]).orElse('')}
    </output>
    <section role="log" aria-label={`Chat with ${opponent}`} tabIndex={0}
      className={classes.of('chat-log club-outlined focus-ringed', logFollowsTheLine ? 'follows-the-newest' : '')}
      /* Firefox scrolls a wheel turn by the snap it had before the turn, so the log stops following once its snap
        lands */
      onScroll={({currentTarget}) => logMoves(logIsAtItsEnd(currentTarget.scrollTop))} onScrollEnd={logStopsFollowing}
      onPointerDown={logStopsFollowing} onWheel={logStopsFollowing}
      onFocus={logStopsFollowing}>
      {not(lines.length || has(missing) || isNotReadYet) && <p className="paragraph muted-ink">Nothing said yet.</p>}
      {is(lines.length) && <ol className="chat-lines">{lines.map(({by, text, learned}) =>
        <li key={learned} className={classes.of('chat-line', looksOf[by])}>
          <p className="caption bold ink">{nameOf[by](opponent)}</p>
          <p className="paragraph">{text}</p>
        </li>)}</ol>}
    </section>
    {hasAField && <SayToOpponent/>}
  </section></TheLogsPlace.Provider>;
};

export const GameChat: FC = () => {
  const {hasAField, isFollowedInAnotherTab, whenItCanBeRead} = useGameChat();
  return whenItCanBeRead(chat =>
    <ReadableChat {...chat} hasAField={hasAField} isFollowedInAnotherTab={isFollowedInAnotherTab}/>);
};
