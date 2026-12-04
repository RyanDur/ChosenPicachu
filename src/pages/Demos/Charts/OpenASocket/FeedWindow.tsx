import {FC, useId} from 'react';
import {maybe} from '@ryandur/sand';
import {madeUpFeed} from './made-up-feed';
import {useFeed} from './useFeed';

export const FeedWindow: FC = () => {
  const [{newestFirst}] = useFeed();
  const barId = useId();
  return <figure className="little-window card hairline-outline rounded-corners">
    <figcaption id={barId} className="little-bar caption uppercase field hairline-rule-below">A made-up feed · the
      newest message is at the top</figcaption>
    <section className="little-view feed-view">
      <ol className="feed-messages" aria-labelledby={barId}>
        {newestFirst.map(message => <li key={message.at} className="feed-message caption">
          {madeUpFeed.kept(message)
            ? <code className="feed-text monospaced unbroken">{message.text}</code>
            : <s className="muted-ink"><code className="feed-text monospaced unbroken">{message.text}</code></s>}
          {' '}<span>{madeUpFeed.saidOf(message)}</span>
        </li>)}
      </ol>
      <p className="caption monospaced">the newest message: {maybe(newestFirst[0]).map(madeUpFeed.traceOf).orElse('')}</p>
    </section>
  </figure>;
};
