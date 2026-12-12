import {FC} from 'react';
import {PartSection} from '@pages/Demos/PartSection';
import {PartItself} from '@pages/Demos/PartItself';
import {ThePart} from '@pages/Demos/the-part';
import {MessagesAtTheStart} from './messages-at-the-start';
import {PartOpening} from '@pages/Demos/PartOpening';
import {PartFoot} from '@pages/Demos/PartFoot';
import {Exhibit, ExhibitFoot} from '@pages/Demos/Exhibit';
import {Mdn, WorkingCode} from '../../Recipe';
import {DemoLink} from '@pages/Demos/DemoLink';
import {chartsBook} from '../charts-book';
import {chartsBookPlace} from '../place-in-the-book';
import {FeedProvider} from './FeedProvider';
import {ConnectionChoice} from './ConnectionChoice';
import {ChecksWrittenChoice} from './ChecksWrittenChoice';
import {FeedLog} from './FeedLog';
import {FeedResult} from './FeedResult';
import {FeedAnnounced} from './FeedAnnounced';
import {SocketListing} from './SocketListing';
import {HeldTrades} from './HeldTrades';
import exchangePath from '../../Market/exchange.ts?path';
import frameBatchPath from '../../Market/frameBatch.ts?path';
import coinbasePath from '../../Market/coinbase.ts?path';
import liveTradesPath from '../../Market/live-trades.ts?path';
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
    <p className="paragraph">The choice “The three checks, written” below shows two ways to write in that style, both
      in TypeScript. One uses Maybe, a type that holds a value or holds nothing. The other uses a union type, a type
      whose value is one of a few named kinds, and one function. Both use the same decoder, the same three checks and
      the same handling when the feed fails.</p>
    <ConnectionChoice/>
    <ChecksWrittenChoice/>
    <FeedLog/>
    <SocketListing/>
    <WorkingCode paths={[coinbasePath, exchangePath, frameBatchPath, liveTradesPath]}/>
    <FeedResult/>
  </section>;

export const OpenASocket: FC = () =>
  <MessagesAtTheStart.Provider value={4}>
    <ThePart value={chartsBookPlace.partOf(chartsBook.openASocket)}><PartSection>
      <PartItself>
        <PartOpening><p className="paragraph">{chartsBook.told[chartsBook.openASocket].says}</p></PartOpening>
        <section className="part-demo tutorials"><FeedProvider>
          <Exhibit name={exhibitName}>
            <TheFeed/>
            <ExhibitFoot><strong className="bold">{`${exhibitName}.`}</strong> A connection that stays open, and the
              three checks every message has to pass.</ExhibitFoot>
          </Exhibit>
          <FeedAnnounced/>
          <HeldTrades/>
        </FeedProvider></section>
        <PartFoot/>
      </PartItself>
    </PartSection></ThePart></MessagesAtTheStart.Provider>;
