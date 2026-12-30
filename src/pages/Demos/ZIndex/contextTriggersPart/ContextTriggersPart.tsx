import {FC} from 'react';
import {carve, lines, Snippet} from '@components/samples';
import {MdnLink} from '@components/MdnLink';
import {ContextTriggersExhibit} from './ContextTriggersExhibit';
import {PartLink} from '../partLinks';
import zIndexCss from '../ZIndex.css?sample';
import tabsCss from '../../../../styles/tabs.css?sample';
import '../../Passages.css';

export const ContextTriggersPart: FC = () => <>
  <ContextTriggersExhibit/>
  <ol className="passages raised-card padded">
    <li className="passage">
      <p className="paragraph">More properties than z-index form a stacking context. MDN, Mozilla’s web reference,
        keeps <MdnLink path="Web/CSS/CSS_positioned_layout/Stacking_context">the whole
          list</MdnLink>, and these are the ones a page meets most. I put one that forms none beside them because
        telling them apart is the lesson.</p>
    </li>
    <li className="passage">
      <p className="paragraph">With nothing on it, card A is a plain grid item, a box laid out by a parent whose
        display is grid. Its list’s 9999 is compared with card B’s 1 in the page’s context, so the list opens on
        top. The drawing isolates itself only to keep its z-indexes to itself.</p>
      <Snippet label="CSS" lines={lines.fromTheExhibit([
        ...carve.between(zIndexCss, '.nesting-drawing {', '    padding: var(--base-x-1_5);'),
        lines.aside('    /* …the cards and the list */'),
        lines.plain('}')
      ])}/>
    </li>
    <li className="passage">
      <p className="paragraph"><MdnLink path="Web/CSS/position"><code className="monospaced">position:
        relative</code></MdnLink> is
        not enough on its own, and neither is absolute: an element positioned either way forms a context only together
        with a z-index other than auto. Fixed, which pins an element to the window, and sticky are
        different. Each forms a context by itself. Sticky
        scrolls with the page until it reaches an edge and then stays there. Press position’s values
        in <PartLink part="how-position-places-a-box"/>.</p>
      <Snippet label="CSS" lines={lines.fromTheExhibit(carve.unit(zIndexCss, '.card-b {'))}/>
    </li>
    <li className="passage">
      <p className="paragraph"><MdnLink path="Web/CSS/z-index"><code className="monospaced">z-index:
        1</code></MdnLink> forms one on a flex item as it does on a grid item: a flex item is a box laid out by a parent
        whose display is flex. Card B in <PartLink part="why-9999-still-loses"/> had position: relative as well, and
        either is enough.</p>
      <Snippet label="CSS" lines={lines.fromTheExhibit(carve.unit(zIndexCss, '.forms-context {'))}/>
    </li>
    <li className="passage">
      <p className="paragraph">Card A wears each of these as a class: <MdnLink path="Web/CSS/opacity"><code
        className="monospaced">opacity: 0.9</code></MdnLink>, <MdnLink path="Web/CSS/transform"><code
        className="monospaced">transform: rotate(-1deg)</code></MdnLink> and <MdnLink path="Web/CSS/isolation"><code
        className="monospaced">isolation: isolate</code></MdnLink>. I use isolation on purpose here: the tab’s content
        wears it, in tabs.css, so no z-index inside a tab is ever compared with one outside it.</p>
      <Snippet label="CSS" lines={lines.fromTheExhibit([
        ...carve.unit(zIndexCss, '.faded {'), lines.blank,
        ...carve.unit(zIndexCss, '.turned {'), lines.blank,
        ...carve.unit(zIndexCss, '.isolated {')
      ])}/>
      <Snippet label="CSS" lines={carve.unit(tabsCss, '.tabs ~ * {')}/>
    </li>
  </ol>
</>;
