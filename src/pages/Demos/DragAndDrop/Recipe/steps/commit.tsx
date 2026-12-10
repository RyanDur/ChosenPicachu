import {FC} from 'react';
import {carve, Codes, lines, Says, Snippet, Step, StepHeading, Want, Words} from '../../../Recipe';
import {Term} from '../Term';
import {sources} from './sources';
import {useListSource} from './useListSource';

export const CommitCrossing: FC = () => {
  const listSource = useListSource();
  return <Step>
    <StepHeading title="Reorder at the crossing"/>
    <Words>
      <Want>You want the order to move as you drag; waiting for the drop hides the result until it is too late to change
        your mind.</Want>
      <Says>Reorder inside the dragover that detected the <Term word="crossing">crossing</Term>, and let the drop keep
        it. The state updates during the drag, the markup renders from it, and React moves the li with the same key to
        its new place while the browser still shows the drag image under the pointer. Carrying the item back is only
        more crossings, so the item can always return to its old place. While an item is still sliding, the reducer
        ignores crossings over it or past it. A drag that ends without a drop, with Escape or a let-go outside the
        list, puts back the order from the lift.</Says>
    </Words>
    <Codes>
      <Snippet label="TS" lines={[
        ...carve.unit(sources.crossing, 'const over'), lines.blank,
        ...carve.between(listSource, 'onDragOver={crossing.over(sort.held, sort.order)(item, index, () =>',
          'dispatch(dragSortChange.crossed(index)))}'), lines.blank,
        ...carve.unit(sources.dragSort, 'const crossed'), lines.blank,
        ...carve.unit(sources.slideStarts, 'const slidingInTheWay'), lines.blank,
        ...carve.unit(sources.slideStarts, 'const passedOnTheWay'), lines.blank,
        ...carve.elided(carve.unit(sources.dragSort, 'const released'), 'slideStarts: wentBack', 'held: nothing()',
          '// … and stops the slides this drag started, which only the animated list has')
      ]}/>
    </Codes>
  </Step>;
};
