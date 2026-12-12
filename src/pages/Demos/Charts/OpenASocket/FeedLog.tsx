import {FC, useId} from 'react';
import {maybe} from '@ryandur/sand';
import {useControls} from '../../Controls';
import {madeUpFeed} from './made-up-feed';
import {useFeed} from './useFeed';

export const FeedLog: FC = () => {
  const [{newestFirst}] = useFeed();
  const {checksWritten} = useControls();
  const barId = useId();
  return <figure className="little-window card hairline-outline rounded-corners">
    <figcaption id={barId} className="little-bar caption uppercase field hairline-rule-below">A made-up feed · the
      newest message is at the top</figcaption>
    <section className="little-view feed-view">
      <ol className="feed-messages" aria-labelledby={barId}>
        {newestFirst.map(message => <li key={message.at} className="feed-message caption">
          {madeUpFeed.kept(message, checksWritten)
            ? <code className="monospaced ellipsis">{message.text}</code>
            : <s className="muted-ink ellipsis"><code className="monospaced">{message.text}</code></s>}
          {' '}<span>{madeUpFeed.saidOf(message, checksWritten)}</span>
        </li>)}
      </ol>
      <p className="caption monospaced">the newest message: {maybe(newestFirst[0])
        .map(message => madeUpFeed.traceOf(message, checksWritten)).orElse('')}</p>
    </section>
  </figure>;
};
