import {FC} from 'react';
import {PartItself} from '@pages/Demos/PartItself';
import {PartOpening} from '@pages/Demos/PartOpening';
import {PartFoot} from '@pages/Demos/PartFoot';
import {TheItemThatLifts} from './TheItemThatLifts';

export const ListItemThatDrags: FC = () =>
  <PartItself>
    <PartOpening>
      <p className="paragraph">One attribute lets the browser lift an item. This part shows what the browser does with
        it before we write any script.</p>
    </PartOpening>
    <TheItemThatLifts/>
    <PartFoot/>
  </PartItself>;
