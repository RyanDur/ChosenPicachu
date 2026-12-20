import {FC} from 'react';
import {PartSection} from '@pages/Demos/PartSection';
import {PartItself} from '@pages/Demos/PartItself';
import {ThePart} from '@pages/Demos/the-part';
import {PartOpening} from '@pages/Demos/PartOpening';
import {PartFoot} from '@pages/Demos/PartFoot';
import {Exhibit, ExhibitFoot} from '@pages/Demos/Exhibit';
import {Mdn} from '../../Recipe';
import {DemoLink} from '@pages/Demos/DemoLink';
import {candleDefinedAt} from '../candle-defined';
import {chartsBook} from '../charts-book';
import {chartsBookPlace} from '../place-in-the-book';
import {useControls} from '../../Controls';
import {ConnectionChoice, FeedAnnounced, FeedProvider, MessagesAtTheStart} from '../OpenASocket';
import {PastChoice} from './PastChoice';
import {PastWorkingCode} from './PastWorkingCode';
import {PastWaysCompared} from './PastWaysCompared';
import {RequestWrittenChoice} from './RequestWrittenChoice';
import {TheMinutes} from './TheMinutes';
import {PastResult} from './PastResult';
import {PastListing} from './PastListing';
import {thePast} from './the-past';
import {PeriodsTold} from './PeriodsTold';
import {periodsToldHeadingId} from '../periodsToldHeadingId';
import '../../LittleWindow.css';
import '../../Tutorials.css';
import './JoinThePast.css';

const exhibitName = 'The past, then the live trades';

const socketPart = chartsBook.openASocket;

const ThePastJoined: FC = () =>
  <section className="join-the-past">
    <p className="paragraph">The exchange also answers plain requests over <Mdn
      path="Web/API/Fetch_API">HTTP</Mdn>. Trades are grouped into equal buckets of time, and each bucket becomes
      one <DemoLink
      to={candleDefinedAt}>candle</DemoLink>, its open, high, low and close. The chart shows one period, <DemoLink
      to={chartsBook.address(chartsBook.joinThePast)}
      heading={periodsToldHeadingId}>the last hour, day or week</DemoLink>, as the trader chooses. We ask the exchange
      for the chosen period’s recent candles when the page’s script starts and each time the reader chooses a period,
      and check them as <DemoLink
      to={chartsBook.address(socketPart)}>part {chartsBook.ordinalOf(socketPart)}</DemoLink> checks the live
      messages.</p>
    <p className="paragraph">Then we join the two. The fetched candles run up to where the live ones begin, the live
      ones follow, and we keep only the chart’s period.</p>
    <p className="paragraph">A request has more ways to fail than a message has. It may never reach the exchange, the
      exchange may refuse it, or the answer may be something we cannot read. We write it in the railway style from
      part {chartsBook.ordinalOf(socketPart)}, and here the second track carries the reason.</p>
    <p className="paragraph">The third control, The request, written, chooses between two ways, both in TypeScript and
      both with the same decoder: one with AsyncResult, a value that arrives later as a success or a failure, and one
      with a promise of a union type. In part {chartsBook.ordinalOf(socketPart)} the two ways came out about the same.
      Here the request can fail for a reason, its answer arrives later, and we can stop it. The listing below follows
      the way you choose and shows how it handles all three.</p>
    <ConnectionChoice/>
    <PastChoice/>
    <RequestWrittenChoice/>
    <TheMinutes/>
    <PastWaysCompared/>
    <PastListing/>
    <PastWorkingCode/>
    <PastResult/>
  </section>;

const PastFoot: FC = () => useControls().past === 'fetched'
  ? <ExhibitFoot><strong className="bold">{`${exhibitName}.`}</strong> Fetched candles on the left, live ones after
    them, and the fetched candles the join dropped at the end, dashed, while their minutes are drawn.</ExhibitFoot>
  : <ExhibitFoot><strong className="bold">{`${exhibitName}.`}</strong> Only live candles, up to the
    newest {thePast.shown}.</ExhibitFoot>;

export const JoinThePast: FC = () =>
  <MessagesAtTheStart.Provider value={9}>
    <ThePart value={chartsBookPlace.partOf(chartsBook.joinThePast)}><PartSection>
      <PartItself>
        <PartOpening><p className="paragraph">{chartsBook.told[chartsBook.joinThePast].says}</p></PartOpening>
        <section className="part-demo tutorials"><FeedProvider>
          <Exhibit name={exhibitName}>
            <ThePastJoined/>
            <PastFoot/>
          </Exhibit>
          <FeedAnnounced/>
          <PeriodsTold/>
        </FeedProvider></section>
        <PartFoot/>
      </PartItself>
    </PartSection></ThePart></MessagesAtTheStart.Provider>;
