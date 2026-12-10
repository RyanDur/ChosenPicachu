import {FC} from 'react';
import {TabLink} from '@pages/Demos/TabLink';
import {DemoTopics} from '@pages/Demos';
import {MotionDial} from '../../../Controls';
import {Codes, Mdn, Says, Snippet, DialStep, StepHeading, Want, Words, lines, carve} from '../../../Recipe';
import {sources} from './sources';
import {useListSource} from './useListSource';

export const SlideCrossed: FC = () => {
  const listSource = useListSource();
  return <DialStep>
    <StepHeading title="Slide the crossed item into place"><MotionDial name="native-motion"/></StepHeading>
    <Words>
      <Want>A swap that jumps is hard to follow. A view transition, the browser’s way of animating a page from
        one state to the next by taking a picture of both, cannot run during the drag: its capture, that picture, would
        swallow the drag’s own events.</Want>
      <Says>The swap happens at once. The crossed item gets the
        class <code className="monospaced">sliding-in</code>, and so does any item a quick drag passed on the way. The
        slide is a <Mdn path="Web/CSS/@keyframes">keyframe</Mdn> animation: an @keyframes rule names the states an
        element passes through, and the browser draws the frames between them. This
        one, <code className="monospaced">slide-in</code>,
        writes only its from, the starting state, so the browser draws the item where it used to be and slides it to its
        new place.</Says>
      <Says>Where it used to be is data. It sits in
        a <TabLink to={DemoTopics.accordions}>custom property</TabLink>, a value the style sheet can read. <code className="monospaced">--starts-places-right</code> says how many places to the right of its new place the
        item starts: 1 when it starts from the right, -1 when it starts from the left. Both directions share the one
        keyframe. It reads the number with <code className="monospaced">var()</code>.</Says>
      <Says>The list’s rule sets how long the slide runs from <code
        className="monospaced">--swap-slide-duration</code>, a custom property in the site’s timing style sheet that
        holds 0.15s.</Says>
      <Says>The slide has two names, <code className="monospaced">sliding-in</code> and <code className="monospaced">sliding-in-again</code>, and both run the same keyframes. A new start moves the item
        to the other name, so the browser starts the slide over even when the last one ended a moment before.</Says>
      <Says>A drag that ends without a drop puts the order back, so the slides it started would run from places the
        items no longer hold. The reducer keeps the items this drag set sliding
        in <code className="monospaced">slidesThisDragStarted</code>, and <code className="monospaced">released</code> stops
        only those, leaving any slide an earlier drop started.</Says>
    </Words>
    <Codes>
      <Snippet label="TS" lines={[
        ...carve.unit(sources.dragSort, 'const crossed'), lines.blank,
        ...carve.unit(sources.dragSort, 'const tradedPast'), lines.blank,
        ...carve.unit(sources.slideStarts, 'const afterCrossing'), lines.blank,
        ...carve.unit(sources.slideStarts, 'const passedOnTheWay'), lines.blank,
        ...carve.unit(sources.slideStarts, 'const stopped'), lines.blank,
        ...carve.between(sources.dragSort, 'slideStarts: wentBack(sort)', 'slidesThisDragStarted: [],'), lines.blank,
        ...carve.unit(sources.itemSlide, 'export const itemSlide'), lines.blank,
        ...carve.between(listSource, 'const slide = itemSlide(', 'style={slide.startingPlace()}')
      ]}/>
      <Snippet label="CSS" lines={[
        ...carve.unit(sources.sortableListCss, '.sliding-in {'), lines.blank,
        ...carve.unit(sources.sortableListCss, '.sliding-in-again {'), lines.blank,
        ...carve.unit(sources.sortableListCss, ':is(.sliding-in, .sliding-in-again) {'), lines.blank,
        ...carve.unit(sources.sortableListCss, '@keyframes slide-in {'), lines.blank,
        ...carve.unit(sources.sortableListCss, '@keyframes slide-in-again {')
      ]}/>
    </Codes>
  </DialStep>;
};
