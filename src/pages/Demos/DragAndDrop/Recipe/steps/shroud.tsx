import {FC} from 'react';
import {OriginDial, useControls} from '../../../Controls';
import {carve, Codes, DialStep, lines, Mdn, Says, Snippet, StepHeading, Want, Words} from '../../../Recipe';
import {itemSources} from './itemSources';
import {sources} from './sources';

export const FadeOrigin: FC = () => {
  const itemSource = itemSources[useControls().origin];
  return <DialStep>
    <StepHeading title="Fade the lifted card almost away"><OriginDial name="native-origin"/></StepHeading>
    <Words>
      <Want>With the drag image under the pointer, the card it came from reads as a duplicate, but removing it can end
        the drag: some engines stop the drag when its source disappears.</Want>
      <Says>So the card does not disappear; it fades almost away. This is the hide list, so its Item reads which item is
        held from the list’s state and wears the class while it is the held one. The CSS behind the class is
        an <Mdn path="Web/CSS/opacity">opacity</Mdn> of nearly nothing: the node stays in the page, the drag keeps its
        source, and the reader sees one card moving with the pointer.</Says>
      <Says>The item fades only after the browser has taken its picture. The browser takes the picture once our
        dragstart handler returns, and React would have drawn the faded item by then. So the handler records the lift
        at once, and waits one frame with <code className="monospaced">paints.requestAnimationFrame</code> before it fades
        the item. <code className="monospaced">paints</code> is the page’s frame clock, which the site hands to any
        component that asks through <code className="monospaced">usePagePaints</code>, so a test can run the frames
        itself. Without that wait, the picture under the pointer would fade too.</Says>
    </Words>
    <Codes>
      <Snippet label="TS" lines={[
        ...carve.between(itemSource, 'const {held, pictureTaken, gripped} = useDragSort();',
          'const {held, pictureTaken, gripped} = useDragSort();'),
        ...carve.between(itemSource, 'const paints = usePagePaints();', 'const paints = usePagePaints();'), lines.blank,
        ...carve.between(itemSource, 'const fadedWhileHeld', 'const fadedWhileHeld'), lines.blank,
        ...carve.between(itemSource, "className={classNames('draggable'", "fadedWhileHeld && 'left-behind', className)}"),
        lines.blank,
        ...carve.between(itemSource, 'onDragStart={event => {', '    }}'), lines.blank,
        ...carve.unit(sources.dragSort, 'const lifted'), lines.blank,
        ...carve.between(sources.dragSort, 'pictureTaken: (): DragSort', 'pictureTaken: (): DragSort')
      ]}/>
      <Snippet label="CSS" lines={[
        ...carve.unit(sources.fadingCss, '.left-behind {'),
        lines.aside('/* opacity, not visibility: a card hidden by visibility is out of view, and so is the drag’s source */')
      ]}/>
    </Codes>
  </DialStep>;
};
