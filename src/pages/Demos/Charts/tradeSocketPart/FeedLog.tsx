import {FC, useId} from 'react';
import {useControls} from '../../readerSettings/useControls';
import {madeUpFeed} from './madeUpFeed';
import {useFeed} from './useFeed';
import '../../LittleWindow.css';

export const FeedLog: FC = () => {
  const [{newestFirst}] = useFeed();
  const {checksWritten} = useControls();
  const barId = useId();
  return <figure className="little-window outlined-card">
    <figcaption id={barId} className="little-bar captioned-bar">A made-up feed · the
      newest message is at the top</figcaption>
    <section className="little-view feed-view">
      <ol className="feed-messages" aria-labelledby={barId}>
        {newestFirst.map(message => <li key={message.at} className="feed-message caption">
          {madeUpFeed.kept(message, checksWritten)
            ? <code className="monospaced ellipsis">{message.text}</code>
            : <s className="muted-ink ellipsis"><code className="monospaced">{message.text}</code></s>} <span>{
            madeUpFeed.saidOf(message, checksWritten)}</span>
        </li>)}
      </ol>
      <p className="caption monospaced">the newest message: {madeUpFeed.newestTraced(newestFirst, checksWritten)}</p>
    </section>
  </figure>;
};
