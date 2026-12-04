import {FC} from 'react';
import {PartSection} from '@pages/Demos/PartSection';
import {PartItself} from '@pages/Demos/PartItself';
import {ThePart} from '@pages/Demos/the-part';
import {PartOpening} from '@pages/Demos/PartOpening';
import {PartFoot} from '@pages/Demos/PartFoot';
import {Exhibit, ExhibitFoot} from '@pages/Demos/Exhibit';
import {Mdn, WorkingCode} from '../../Recipe';
import {DemoLink} from '@pages/Demos/DemoLink';
import {chartsBook} from '../charts-book';
import {chartsBookPlace} from '../place-in-the-book';
import {FeedProvider} from './FeedProvider';
import {ConnectionChoice} from './ConnectionChoice';
import {FeedLog} from './FeedLog';
import {FeedResult} from './FeedResult';
import {FeedAnnounced} from './FeedAnnounced';
import {SocketListing} from './SocketListing';
import exchangeSource from '../../Market/exchange.ts?sample';
import coinbaseSource from '../../Market/coinbase.ts?sample';
import liveTradesSource from '../../Market/live-trades.ts?sample';
import '../../LittleWindow.css';
import '../../Tutorials.css';
import './OpenASocket.css';

const exhibitName = 'The messages, as they arrive';
const chartDrawn = chartsBook.drawTheChart;

const TheFeed: FC = () =>
  <section className="open-a-socket">
    <p className="paragraph">A page usually asks and the server answers, once. We open a <Mdn
      path="Web/API/WebSocket"><code className="monospaced">WebSocket</code></Mdn> to the exchange, a connection the
      server can keep sending on, which <DemoLink
      to={chartsBook.address(chartDrawn)}>part {chartsBook.ordinalOf(chartDrawn)}</DemoLink> first names, and ask for
      one product’s matches. A match is one trade.</p>
    <p className="paragraph">Each message arrives as JSON, the text format the exchange writes its messages in, and is
      checked three ways before it counts as a trade. We write the checks in a style called railway oriented
      programming. The code runs along one track while every check passes. A message that fails a check moves to a
      second track, which passes by every later step.</p>
    <ConnectionChoice/>
    <FeedLog/>
    <SocketListing/>
    <WorkingCode paths={[coinbaseSource.path, exchangeSource.path, liveTradesSource.path]}/>
    <FeedResult/>
  </section>;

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
      <section className="part-demo tutorials"><FeedProvider>
        <Exhibit name={exhibitName}>
          <TheFeed/>
          <ExhibitFoot><strong className="bold">{`${exhibitName}.`}</strong> A connection that stays open, and the
            three checks every message has to pass.</ExhibitFoot>
        </Exhibit>
        <FeedAnnounced/>
      </FeedProvider></section>
      <PartFoot/>
    </PartItself>
  </PartSection></ThePart>;
};
