import {FC} from 'react';
import {classes} from '@components';
import {useControls} from '../../../readerSettings/useControls';
import {secondPosition} from './secondPosition';
import '../../../LittleWindow.css';
import '../../LittlePage.css';

const sixBoxes = Array.from({length: 6}, (_, at) => at);
const fourBoxes = Array.from({length: 4}, (_, at) => at);

export const PositionWindow: FC = () => {
  const {chosenPosition, chosenParentPosition} = useControls();
  const measuredFrom = secondPosition.measuredFrom(chosenPosition, chosenParentPosition);
  return <section className="little-window outlined-card">
    <p className="little-bar captioned-bar">The window</p>
    <section className="little-view transformed">
      {measuredFrom === 'view' && <span className="measured-from alarm-dot" aria-hidden="true"/>}
      {measuredFrom === 'scroll-edge' && <span className="sticking-edge alarm-backed" aria-hidden="true"/>}
      <section className="little-page focus-ringed" aria-label="The little page" tabIndex={0}>
        {measuredFrom === 'little-page' && <span className="measured-from alarm-dot" aria-hidden="true"/>}
        <p className="page-top little-box muted-dashed-outline rounded-corners caption">the top of the page</p>
        <section className={classes.of('parent little-parent plan-sand muted-dashed-outline rounded-corners',
          measuredFrom === 'parent' && 'positioned alarm-ringed')}>
          {measuredFrom === 'parent' && <span className="measured-from alarm-dot" aria-hidden="true"/>}
          <p className="little-box plan-blue hairline-outline rounded-corners">First</p>
          <p className={classes.of('second little-box plan-mint hairline-outline rounded-corners',
            chosenPosition)}>
            Second
            {measuredFrom === 'own-place' &&
              <span className="old-place alarm-dashed-outline rounded-corners" aria-hidden="true"/>}
          </p>
          <p className="little-box plan-blue hairline-outline rounded-corners">Third</p>
          {sixBoxes.map(box => <p key={box} className="little-box muted-dashed-outline rounded-corners caption">more
            inside the parent</p>)}
        </section>
        {fourBoxes.map(box => <p key={box} className="little-box muted-dashed-outline rounded-corners caption">more
          of the page</p>)}
      </section>
      {measuredFrom === 'little-page' && <span className="page-ring alarm-ringed" aria-hidden="true"/>}
    </section>
  </section>;
};
