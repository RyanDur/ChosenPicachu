import {FC} from 'react';
import {PartSection} from '@pages/Demos/PartSection';
import {PartItself} from '@pages/Demos/PartItself';
import {ThePart} from '@pages/Demos/the-part';
import {PartOpening} from '@pages/Demos/PartOpening';
import {PartFoot} from '@pages/Demos/PartFoot';
import {Exhibit, ExhibitFoot} from '@pages/Demos/Exhibit';
import {DemoLink} from '@pages/Demos/DemoLink';
import {Mdn} from '../../Recipe';
import {chartsBook} from '../charts-book';
import {chartsBookPlace} from '../place-in-the-book';
import {PastChoice} from './PastChoice';
import {TheMinutes} from './TheMinutes';
import {PastResult} from './PastResult';
import '../../LittleWindow.css';
import '../../Tutorials.css';
import './JoinThePast.css';

const exhibitName = 'The past, then the live trades';
const socketPart = chartsBook.openASocket;

const ThePastJoined: FC = () =>
  <section className="join-the-past">
    <p className="paragraph">The exchange also answers plain requests over <Mdn
      path="Web/API/Fetch_API">HTTP</Mdn>. We ask it once for each period the chart shows, for recent candles, each the
      size of one bucket of time, and check them as we check the live messages.</p>
    <p className="paragraph">Then we join the two. The fetched candles run up to where the live ones begin, the live
      ones follow, and we keep only the chart’s period.</p>
    <p className="paragraph">A request has more ways to fail than a message has. It may never reach the exchange, the
      exchange may refuse it, or the answer may be something we cannot read. We write it in the railway style
      from <DemoLink to={chartsBook.address(socketPart)}>part {chartsBook.ordinalOf(socketPart)}</DemoLink>, and here
      the second track carries the reason.</p>
    <PastChoice/>
    <TheMinutes/>
    <PastResult/>
  </section>;

export const JoinThePast: FC = () => {
  const {place, previous, next} = chartsBookPlace.of(chartsBook.joinThePast);
  const part = {
    heading: chartsBook.names[chartsBook.joinThePast],
    headingId: `${chartsBook.joinThePast}-heading`,
    place,
    previous,
    next
  };
  return <ThePart value={part}><PartSection>
    <PartItself>
      <PartOpening><p className="paragraph">{chartsBook.told[chartsBook.joinThePast].says}</p></PartOpening>
      <section className="part-demo tutorials">
        <Exhibit name={exhibitName}>
          <ThePastJoined/>
          <ExhibitFoot><strong className="bold">{`${exhibitName}.`}</strong> Fetched candles on the left, live ones after
            them, and the fetched candles the join dropped at the end, dashed.</ExhibitFoot>
        </Exhibit>
      </section>
      <PartFoot/>
    </PartItself>
  </PartSection></ThePart>;
};
