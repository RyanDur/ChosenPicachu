import {FC} from 'react';
import {PartBody, CurrentPartContext, PartOpening} from '@pages/Demos/part';
import {PartFoot} from '@pages/Demos/part/PartFoot';
import {Exhibit} from '@pages/Demos/Exhibit';
import {chartsBook} from '../partPages';
import {ChartPartSection} from '../ChartPartSection';
import {FeedAnnouncement, OpeningMessageCountContext} from '../tradeSocketPart';
import {FeedProvider} from '../tradeSocketPart/FeedProvider';
import {LiveBuckets} from './LiveBuckets';
import '../../PartPage.css';

const exhibitName = 'The chart, drawn by the feed';

export const TradeBucketsPart: FC = () =>
  <OpeningMessageCountContext.Provider value={9}>
    <CurrentPartContext value={chartsBook.currentPart('group-trades-into-buckets')}>
      <ChartPartSection>
        <PartBody>
          <PartOpening><p className="paragraph">{chartsBook.saysOf('group-trades-into-buckets')}</p></PartOpening>
          <section className="part-demo"><FeedProvider>
            <Exhibit name={exhibitName}>
              <LiveBuckets/>
              <p className="paragraph"><strong className="bold">{`${exhibitName}.`}</strong> The chart chosen in the
                index, drawn from trades as they arrive.</p>
            </Exhibit>
            <FeedAnnouncement/>
          </FeedProvider></section>
          <PartFoot/>
        </PartBody>
      </ChartPartSection></CurrentPartContext>
  </OpeningMessageCountContext.Provider>;
