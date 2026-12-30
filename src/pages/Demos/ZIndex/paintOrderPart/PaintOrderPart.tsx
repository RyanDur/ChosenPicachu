import {ClassGloss} from '@pages/Demos/Accordions';
import {FC} from 'react';
import {Snippet, lines, carve} from '@components/samples';
import {DemoLink} from '@pages/Demos/DemoLink';
import {customPropertiesDefinitionAddress} from '@pages/Demos/Accordions/partPages';

import {PaintOrderExhibit} from './PaintOrderExhibit';
import {RaisedCardDiagram} from './RaisedCardDiagram';
import {PaintOrderDiagram} from './PaintOrderDiagram';
import exhibitSource from './PaintOrderExhibit/PaintOrderExhibit.tsx?sample';
import exhibitCss from './PaintOrderExhibit/PaintOrderExhibit.css?sample';
import timingCss from '../../../../styles/timing.css?sample';
import '../../Passages.css';

export const PaintOrderPart: FC = () => <>
  <PaintOrderExhibit/>
  <ol className="passages raised-card padded">
    <li className="passage">
      <p className="paragraph">The pile is a list of three cards, First, Second and Third, in that order in the
        code. Every card is positioned: its position is set to something other than static, the default, so it
        can be placed by offsets and can overlap another box. Each card is relative, and while the pile is
        collapsed each is absolute, which takes it out of the page’s flow, the run of boxes that make room for
        each other, and puts all three in the same spot. Where boxes overlap, the browser paints them one after
        another, and the one painted last covers the rest. That order is the stacking order. The z-index
        property changes it, and its starting value, auto, keeps a positioned card in the order the code lists
        it. No card here sets a z-index, so First is painted first, Third is painted last, and Third lands on
        top. While the pointer is over the collapsed pile, First turns 12 degrees and Second 6, so the cards fan
        apart, and the turn takes half a second. That time is
        a <DemoLink to={customPropertiesDefinitionAddress}>custom property</DemoLink>, a value named once and read back
        by name: <code className="monospaced">--card-fan-duration</code> is named in the site’s timing.css, and <code
        className="monospaced">var()</code> reads it here.</p>
      <Snippet label="HTML" lines={carve.between(exhibitSource, '<ol id="z-index-pile"', '</ol>')}/>
      <Snippet label="CSS" lines={[
        ...carve.between(timingCss, '--card-fan-duration:', '--card-fan-duration:'), lines.blank,
        ...carve.unit(exhibitCss, '.pile-card {'), lines.blank,
        ...carve.unit(exhibitCss, '.closed {'), lines.blank,
        ...carve.unit(exhibitCss, '&:hover .closed {')
      ]}/>
      <PaintOrderDiagram/>
    </li>
    <li className="passage">
      <p className="paragraph">Choose a card with the pills above the pile, and the page adds the class raised to
        it. <ClassGloss/> A rule is a selector, which names the elements it applies to, and the properties it sets. The
        style sheet gives raised a z-index of 1. A positioned card with a z-index of 1 is painted after every card left
        at auto, so the raised card lands on top. The others keep their order under it: they are still at auto, and
        still painted in the order the code lists them. A z-index only shows where cards overlap. Expand the pile, and a
        raise changes nothing you can see. Collapse it again, and the raised card comes down on top.</p>
      <Snippet label="TS" lines={carve.unit(exhibitSource, 'const pileCardClasses =')}/>
      <Snippet label="CSS" lines={carve.unit(exhibitCss, '.raised {')}/>
      <RaisedCardDiagram/>
    </li>
  </ol>
</>;
