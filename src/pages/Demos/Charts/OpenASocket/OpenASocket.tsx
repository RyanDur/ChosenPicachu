import {FC, useEffect, useReducer} from 'react';
import {PartSection} from '@pages/Demos/PartSection';
import {PartItself} from '@pages/Demos/PartItself';
import {ThePart} from '@pages/Demos/the-part';
import {PartOpening} from '@pages/Demos/PartOpening';
import {PartFoot} from '@pages/Demos/PartFoot';
import {Exhibit, ExhibitFoot} from '@pages/Demos/Exhibit';
import {useControls} from '../../Controls';
import {WorkingCode} from '../../Recipe';
import {chartsBook} from '../charts-book';
import {chartsBookPlace} from '../place-in-the-book';
import {feed} from './feed';
import {ConnectionChoice} from './ConnectionChoice';
import {FeedWindow} from './FeedWindow';
import {FeedResult} from './FeedResult';
import {SocketListing} from './SocketListing';
import exchangeSource from '../../Market/exchange.ts?sample';
import coinbaseSource from '../../Market/coinbase.ts?sample';
import liveTradesSource from '../../Market/live-trades.ts?sample';
import '../../LittleWindow.css';
import '../../Tutorials.css';
import './OpenASocket.css';

const exhibitName = 'The messages, as they arrive';

const TheFeed: FC = () => {
  const {connection} = useControls();
  const [arriving, dispatch] = useReducer(feed.reduce, feed.initial);
  useEffect(() => {
    if (connection === 'closed') return undefined;
    const ticking = setInterval(() => dispatch(feed.messageArrived()), feed.every);
    return () => clearInterval(ticking);
  }, [connection]);
  return <section className="open-a-socket">
    <p className="paragraph">A page usually asks and the server answers, once. A WebSocket is a connection that stays
      open, so the server can keep sending on it. We open one to the exchange and ask for one product’s matches. A
      match is one trade.</p>
    <p className="paragraph">Each message is checked three ways before it counts as a trade. We write the checks in a
      style called railway oriented programming. The code runs along one track while every check passes. A message
      that fails a check moves to a second track, which passes by every later step.</p>
    <ConnectionChoice onSent={() => dispatch(feed.messageArrived())}/>
    <FeedWindow newestFirst={feed.newestFirst(arriving)}/>
    <SocketListing/>
    <WorkingCode paths={[coinbaseSource.path, exchangeSource.path, liveTradesSource.path]}/>
    <FeedResult arrived={arriving.arrived} kept={feed.keptIn(arriving)} connection={connection}/>
  </section>;
};

export const OpenASocket: FC = () => {
  const {place, previous, next} = chartsBookPlace.of(chartsBook.openASocket);
  const part = {
    heading: chartsBook.names[chartsBook.openASocket],
    headingId: `${chartsBook.openASocket}-heading`,
    place,
    previous,
    next
  };
  return <ThePart value={part}><PartSection>
    <PartItself>
      <PartOpening><p className="paragraph">{chartsBook.told[chartsBook.openASocket].says}</p></PartOpening>
      <section className="part-demo tutorials">
        <Exhibit name={exhibitName}>
          <TheFeed/>
          <ExhibitFoot><strong className="bold">{`${exhibitName}.`}</strong> A connection that stays open, and the
            three checks every message has to pass.</ExhibitFoot>
        </Exhibit>
      </section>
      <PartFoot/>
    </PartItself>
  </PartSection></ThePart>;
};
