import {FC} from 'react';
import {PartSection} from '@pages/Demos/PartSection';
import {PartItself} from '@pages/Demos/PartItself';
import {ThePart} from '@pages/Demos/the-part';
import {PartOpening} from '@pages/Demos/PartOpening';
import {PartFoot} from '@pages/Demos/PartFoot';
import {chartsBook} from '../charts-book';
import {chartsBookPlace} from '../place-in-the-book';

export const GroupTradesIntoBuckets: FC = () =>
  <ThePart value={chartsBookPlace.partOf(chartsBook.groupTradesIntoBuckets)}><PartSection>
    <PartItself>
      <PartOpening><p className="paragraph">{chartsBook.told[chartsBook.groupTradesIntoBuckets].says}</p></PartOpening>
      <PartFoot/>
    </PartItself>
  </PartSection></ThePart>;
