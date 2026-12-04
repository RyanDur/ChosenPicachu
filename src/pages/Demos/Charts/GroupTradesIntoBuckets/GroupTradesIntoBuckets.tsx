import {FC} from 'react';
import {PartSection} from '@pages/Demos/PartSection';
import {PartItself} from '@pages/Demos/PartItself';
import {ThePart} from '@pages/Demos/the-part';
import {PartOpening} from '@pages/Demos/PartOpening';
import {PartFoot} from '@pages/Demos/PartFoot';
import {Exhibit, ExhibitFoot} from '@pages/Demos/Exhibit';
import {OffersAChart} from '@pages/Demos/OffersAChart';
import {chartsBook} from '../charts-book';
import {chartsBookPlace} from '../place-in-the-book';
import {FeedAnnounced, FeedProvider, MessagesAtTheStart} from '../OpenASocket';
import {DrawnByTheFeed} from './DrawnByTheFeed';
import '../../LittleWindow.css';
import '../../Tutorials.css';

const exhibitName = 'The chart, drawn by the feed';

export const GroupTradesIntoBuckets: FC = () =>
  <MessagesAtTheStart.Provider value={9}>
    <ThePart value={chartsBookPlace.partOf(chartsBook.groupTradesIntoBuckets)}>
      <OffersAChart.Provider value={true}><PartSection>
        <PartItself>
          <PartOpening><p className="paragraph">{chartsBook.told[chartsBook.groupTradesIntoBuckets].says}</p></PartOpening>
          <section className="part-demo tutorials"><FeedProvider>
            <Exhibit name={exhibitName}>
              <DrawnByTheFeed/>
              <ExhibitFoot><strong className="bold">{`${exhibitName}.`}</strong> The chart chosen in the index, drawn
                from trades as they arrive.</ExhibitFoot>
            </Exhibit>
            <FeedAnnounced/>
          </FeedProvider></section>
          <PartFoot/>
        </PartItself>
      </PartSection></OffersAChart.Provider></ThePart>
  </MessagesAtTheStart.Provider>;
