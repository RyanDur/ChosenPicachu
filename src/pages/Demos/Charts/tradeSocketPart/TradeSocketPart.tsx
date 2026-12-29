import {FC} from 'react';
import {PartSection} from '@pages/Demos/PartSection';
import {PartBody} from '@pages/Demos/PartBody';
import {CurrentPartContext} from '@pages/Demos/currentPartContext';
import {OpeningMessageCountContext} from './openingMessageCountContext';
import {PartOpening} from '@pages/Demos/PartOpening';
import {PartFoot} from '@pages/Demos/PartFoot';
import {Exhibit} from '@pages/Demos/Exhibit';
import {MdnLink} from '@components/MdnLink';
import {DemoLink} from '@pages/Demos/DemoLink';
import {chartsBook} from '../chartsBook';
import {chartsBookPlace} from '../placeInTheBook';
import {FeedProvider} from './FeedProvider';
import {ConnectionChoice} from './ConnectionChoice';
import {ChecksChoice} from './ChecksChoice';
import {FeedLog} from './FeedLog';
import {FeedResult} from './FeedResult';
import {FeedAnnouncement} from './FeedAnnouncement';
import {SocketListing} from './SocketListing';
import {SocketWorkingCode} from './SocketWorkingCode';
import {SocketWaysTable} from './SocketWaysTable';
import {HeldTrades} from './HeldTrades';
import '../../LittleWindow.css';
import '../../Tutorials.css';
import './TradeSocketPart.css';

const exhibitName = 'The messages, as they arrive';
const chartDrawn = chartsBook.drawTheChart;

const FeedSection: FC = () =>
  <section className="trade-socket-part">
    <p className="paragraph">A page usually asks and the server answers, once. We open a <MdnLink
      path="Web/API/WebSocket"><code className="monospaced">WebSocket</code></MdnLink> to the exchange, a connection the
      server can keep sending on, which <DemoLink
      to={chartsBook.address(chartDrawn)}>part {chartsBook.ordinalOf(chartDrawn)}</DemoLink> first names, and ask for
      one product’s matches. A match is one trade.</p>
    <p className="paragraph">Each message arrives as JSON, the text format the exchange writes its messages in, and is
      checked three ways before it counts as a trade. We write the checks in a style called railway oriented
      programming. The code runs along one track while every check passes. A message that fails a check moves to a
      second track, which passes by every later step.</p>
    <p className="paragraph">The choice “The three checks, written” below shows two ways to write in that style, both
      in TypeScript. One uses Maybe, a type that holds a value or holds nothing. The other uses a union type, a type
      whose value is one of a few named cases, and one function. Both use the same decoder, the same three checks and
      the same handling when the feed fails.</p>
    <ConnectionChoice/>
    <ChecksChoice/>
    <FeedLog/>
    <SocketWaysTable/>
    <SocketListing/>
    <SocketWorkingCode/>
    <FeedResult/>
  </section>;

export const TradeSocketPart: FC = () =>
  <OpeningMessageCountContext.Provider value={4}>
    <CurrentPartContext value={chartsBookPlace.partOf(chartsBook.openASocket)}><PartSection>
      <PartBody>
        <PartOpening><p className="paragraph">{chartsBook.told[chartsBook.openASocket].says}</p></PartOpening>
        <section className="part-demo tutorials"><FeedProvider>
          <Exhibit name={exhibitName}>
            <FeedSection/>
            <p className="paragraph"><strong className="bold">{`${exhibitName}.`}</strong> A connection that stays open,
              and the three checks every message has to pass.</p>
          </Exhibit>
          <FeedAnnouncement/>
          <HeldTrades/>
        </FeedProvider></section>
        <PartFoot/>
      </PartBody>
    </PartSection></CurrentPartContext></OpeningMessageCountContext.Provider>;
