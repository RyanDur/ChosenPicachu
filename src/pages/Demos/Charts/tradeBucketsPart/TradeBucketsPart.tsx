import {FC} from 'react';
import {PartItself} from '@pages/Demos/PartItself';
import {ThePart} from '@pages/Demos/thePart';
import {PartOpening} from '@pages/Demos/PartOpening';
import {PartFoot} from '@pages/Demos/PartFoot';
import {Exhibit} from '@pages/Demos/Exhibit';
import {chartsBook} from '../chartsBook';
import {chartsBookPlace} from '../placeInTheBook';
import {ChartPartSection} from '../ChartPartSection';
import {FeedAnnouncement, OpeningMessageCountContext} from '../tradeSocketPart';
import {FeedProvider} from '../tradeSocketPart/FeedProvider';
import {LiveBuckets} from './LiveBuckets';
import '../../LittleWindow.css';
import '../../Tutorials.css';

const exhibitName = 'The chart, drawn by the feed';

export const TradeBucketsPart: FC = () =>
  <OpeningMessageCountContext.Provider value={9}>
    <ThePart value={chartsBookPlace.partOf(chartsBook.groupTradesIntoBuckets)}>
      <ChartPartSection>
        <PartItself>
          <PartOpening><p className="paragraph">{chartsBook.told[chartsBook.groupTradesIntoBuckets].says}</p></PartOpening>
          <section className="part-demo tutorials"><FeedProvider>
            <Exhibit name={exhibitName}>
              <LiveBuckets/>
              <p className="paragraph"><strong className="bold">{`${exhibitName}.`}</strong> The chart chosen in the
                index, drawn from trades as they arrive.</p>
            </Exhibit>
            <FeedAnnouncement/>
          </FeedProvider></section>
          <PartFoot/>
        </PartItself>
      </ChartPartSection></ThePart>
  </OpeningMessageCountContext.Provider>;
