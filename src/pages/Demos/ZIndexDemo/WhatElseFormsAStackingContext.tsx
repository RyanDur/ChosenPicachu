import {FC} from 'react';
import {carve, lines, Mdn, Snippet} from '../Recipe';
import {WhatCardAWears} from './WhatCardAWears';
import {PartLink} from './PartLink';
import zIndexCss from './ZIndexDemo.css?sample';
import surfaceCss from '../../../styles/surface.css?sample';
import tabsCss from '@navigation/Tabs/Tabs.css?sample';
import '../Runs.css';

export const WhatElseFormsAStackingContext: FC = () => <>
  <WhatCardAWears/>
  <ol className="runs card rounded-corners lifted padded">
    <li className="run">
      <p className="paragraph">More properties than z-index form a stacking context. MDN, Mozilla’s web reference,
        keeps <Mdn path="Web/CSS/CSS_positioned_layout/Stacking_context">the whole
          list</Mdn>, and these are the ones a page meets most. I put two that form none beside them because
        telling them apart is the lesson.</p>
    </li>
    <li className="run">
      <p className="paragraph">With nothing on it, card A is a plain grid item, a box laid out by a parent whose
        display is grid. The drawing isolates itself, so its list’s 9999 is compared with card B’s 1 in the context
        the drawing forms, and the list opens on top.</p>
      <Snippet label="CSS" lines={lines.fromTheExhibit([
        ...carve.between(zIndexCss, '.nesting-drawing {', '    padding: var(--base-x-1_5);'),
        lines.aside('    /* …the cards and the list */'),
        lines.plain('}')
      ])}/>
    </li>
    <li className="run">
      <p className="paragraph"><Mdn path="Web/CSS/position"><code className="monospaced">position:
        relative</code></Mdn> is
        not enough on its own, and neither is absolute: an element positioned either way forms a context only together
        with a z-index other than auto. Fixed, which pins an element to the window, and sticky are
        different. Each forms a context by itself. Sticky
        scrolls with the page until it reaches an edge and then stays there.</p>
      <Snippet label="CSS" lines={lines.fromTheExhibit(carve.unit(zIndexCss, '.card-b {'))}/>
    </li>
    <li className="run">
      <p className="paragraph"><Mdn path="Web/CSS/outline"><code className="monospaced">outline</code></Mdn> is paint. An
        outline, a border, a background or a shadow changes how a box looks and not how it stacks, so none of them
        forms a context.</p>
      <Snippet label="CSS" lines={carve.unit(surfaceCss, '.outlined {')}/>
    </li>
    <li className="run">
      <p className="paragraph"><Mdn path="Web/CSS/z-index"><code className="monospaced">z-index:
        1</code></Mdn> forms one on a flex item as it does on a grid item: a flex item is a box laid out by a parent
        whose display is flex. Card B in <PartLink part="why-9999-still-loses"/> had position: relative as well, and
        either is enough.</p>
      <Snippet label="CSS" lines={lines.fromTheExhibit(carve.unit(zIndexCss, '.forms-context {'))}/>
    </li>
    <li className="run">
      <p className="paragraph">Card A wears each of these as a class: <Mdn path="Web/CSS/opacity"><code
        className="monospaced">opacity: 0.9</code></Mdn>, <Mdn path="Web/CSS/transform"><code
        className="monospaced">transform: rotate(-1deg)</code></Mdn> and <Mdn path="Web/CSS/isolation"><code
        className="monospaced">isolation: isolate</code></Mdn>. I use isolation on purpose here: the tab’s content
        wears it, in Tabs.css, so no z-index inside a tab is ever compared with one outside it.</p>
      <Snippet label="CSS" lines={lines.fromTheExhibit([
        ...carve.unit(zIndexCss, '.faded {'), lines.blank,
        ...carve.unit(zIndexCss, '.turned {'), lines.blank,
        ...carve.unit(zIndexCss, '.isolated {')
      ])}/>
      <Snippet label="CSS" lines={carve.unit(tabsCss, '.tabs ~ * {')}/>
    </li>
  </ol>
</>;
