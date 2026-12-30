import {FC, ReactElement} from 'react';
import {PartTermLink} from '@pages/Demos/ZIndex/partLinks';
import {Tabs} from '@pages/Demos/tab';
import {TabLink} from '@pages/Demos/TabLink';
import {DemoLink} from '@pages/Demos/DemoLink';

import {exhibitSourceHeadingId} from '../exhibitSourceHeadingId';
import {useControls} from '../../readerSettings/useControls';
import {Exhibit} from '../../Exhibit';
import {FoldType} from '../../readerSettings';
import {carve, Line, lines, Snippet} from '@components/samples';
import {MdnLink} from '@components/MdnLink';
import {dealtFolds, foldInput, matchFoldType} from '../folds';
import {customPropertiesDefinitionAddress} from '../partPages';
import {ExclusiveAccordion} from './ExclusiveAccordion';
import {InclusiveAccordion} from './InclusiveAccordion';
import {FocusRingDiagram} from './FocusRingDiagram';
import {OffScreenInputDiagram} from './OffScreenInputDiagram';
import {RadioGroupDiagram} from './RadioGroupDiagram';
import {KnownHeightDiagram} from './KnownHeightDiagram';
import {SiblingSelectorDiagram} from './SiblingSelectorDiagram';
import {ChevronDiagram} from './ChevronDiagram';
import exclusiveAccordionSource from './ExclusiveAccordion.tsx?sample';
import inclusiveAccordionSource from './InclusiveAccordion.tsx?sample';
import accordionsCss from '../Accordions.css?sample';
import handBuiltFoldMotionCss from '../HandBuiltFoldMotion.css?sample';
import placementCss from '../../../../styles/placement.css?sample';
import surfaceCss from '../../../../styles/surface.css?sample';
import timingCss from '../../../../styles/timing.css?sample';
import '../../Passages.css';
import '../PartDepth.css';

const foldOf = (input: 'checkbox' | 'radio', typed: string): Line[] => [
  lines.plain('<li class="fold">'),
  lines.plain(`  <input id="fold-0-${input}" class="info-toggle off-screen" ${typed}>`),
  lines.plain(`  <label id="fold-0-${input}-label" class="info-label" for="fold-0-${input}">…</label>`),
  lines.plain('  <div class="info">'),
  lines.plain(`    <section class="info-text" aria-labelledby="fold-0-${input}-label">`),
  lines.plain('      <p class="info-paragraph">…</p>'),
  lines.plain('    </section>'),
  lines.plain('  </div>'),
  lines.plain('</li>')
];

const plainFolds: Record<FoldType, Line[]> = {
  inclusive: foldOf('checkbox', 'type="checkbox"'),
  exclusive: foldOf('radio', 'type="radio" name="group"')
};

const foldSamples: Record<FoldType, Line[]> = {
  inclusive: lines.fromTheExhibit(carve.between(inclusiveAccordionSource, '<li key={heading} className="fold">', '</li>')),
  exclusive: lines.fromTheExhibit(carve.between(exclusiveAccordionSource, '<li className="fold" key={heading}>', '</li>'))
};

const exhibitNames: Record<FoldType, string> = {
  inclusive: 'Accordion using checkboxes and a known height',
  exclusive: 'Accordion using a radio group and a known height'
};

const announcements: Record<FoldType, string> = {
  inclusive: ' a checkbox, checked or not checked.',
  exclusive: ' a radio, one of six.'
};

const arrowTurnRules = [
  lines.blank,
  ...carve.between(timingCss, '--accordion-arrow-turn-duration:', '--accordion-arrow-turn-duration:'), lines.blank,
  ...lines.fromTheExhibit(carve.unit(accordionsCss, ':is(.reveal, .drawer) &:not(.close) .info-toggle ~ .info-label::after {'))
];

export const RememberedFoldPart: FC = () => {
  const {foldType, foldMotion} = useControls();
  const input = foldInput.of(foldType);
  return <>
    <Exhibit name={exhibitNames[foldType]}>
      {matchFoldType(foldType, {
        inclusive: (): ReactElement => <InclusiveAccordion className={foldMotion} folds={dealtFolds.known.inclusive}/>,
        exclusive: (): ReactElement => <ExclusiveAccordion className={foldMotion} folds={dealtFolds.known.exclusive}/>
      }).orNull()}
      <p className="paragraph"><strong className="bold">No script:</strong> HTML and CSS alone.</p>
    </Exhibit>
    <ol className="passages raised-card padded">
      <li className="passage">
        <p className="paragraph">This build is a disclosure: a bar you press to show the text under it.
          Everything below is HTML and CSS: what the elements hold, and what a selector can match.</p>
      </li>
      <li className="passage">
        {matchFoldType(foldType, {
          inclusive: (): ReactElement => <p className="paragraph">To open and close a fold, something has to remember
            which way it is. A <MdnLink path="Web/HTML/Element/input/checkbox">checkbox</MdnLink> remembers: it is
            either checked or not, and pressing it switches between the two. So each fold is a list item
            holding three things, in this order: the checkbox, its label, and the text. An id is
            an <TabLink to={Tabs.accordions} heading={exhibitSourceHeadingId}>attribute</TabLink> whose
            value is one no other element on the page shares. The
            label’s <MdnLink path="Web/HTML/Attributes/for">for</MdnLink> attribute names the checkbox’s
            id. That link makes a press anywhere on the label press the checkbox. Each id includes
            the fold’s place in the list, so no two checkboxes share one.</p>,
          exclusive: (): ReactElement => <p className="paragraph">To open and close a fold, something has to remember
            which way it is. A <MdnLink path="Web/HTML/Element/input/radio">radio</MdnLink> remembers: it is either
            checked or not. Radios that share a name form a group, and checking one unchecks the others. So each
            fold is a list item holding three things, in this order: the radio, its label, and the
            text. An id is
            an <TabLink to={Tabs.accordions} heading={exhibitSourceHeadingId}>attribute</TabLink> whose
            value is one no other element on the page shares. The
            label’s <MdnLink path="Web/HTML/Attributes/for">for</MdnLink> attribute names the radio’s id. That link
            makes a press anywhere on the label press the radio. Each id includes the fold’s place in the list, so no
            two radios share one.</p>
        }).orNull()}
        <Snippet label="HTML" lines={plainFolds[foldType]} saysWritten/>
      </li>
      <li className="passage">
        <p className="paragraph">Now a rule has to match on whether the {input} is checked. A class is a name an
          element wears so a rule can pick it out. <MdnLink path="Web/CSS/:checked">:checked</MdnLink> is a
          pseudo-class, a selector that picks an element by its state: here, a checked {input}. The ~ is
          a <MdnLink path="Web/CSS/Subsequent-sibling_combinator">combinator</MdnLink>, a symbol between two selectors
          that says how their elements relate; it picks the siblings that come after the element on its left, the
          elements with the same parent. That is why the order is fixed: the style sheet can only look forward from
          the {input}.
          While it is not checked, this rule collapses the text.</p>
        <Snippet label="CSS" lines={lines.fromTheExhibit(carve.unit(accordionsCss, '.info-toggle:not(:checked) ~ .info {'))}/>
        <SiblingSelectorDiagram/>
      </li>
      <li className="passage">
        <p className="paragraph">A transition is CSS moving a property from its old value to its new one over a set
          time. It can move a height to a number but not to auto, the height the text needs, so the height a fold slides
          to has to be a number, and the simplest is one known ahead of time. Here every panel is the same height, so
          every fold travels the same distance, and a short fold moves like a tall one. The cost is that a short fold
          leaves room under its text, and a tall one makes you scroll.</p>
        <KnownHeightDiagram/>
      </li>
      <li className="part-depth">
        <details aria-labelledby="known-depth">
          <summary id="known-depth" className="fold-bar bold">How the known height works</summary>
          <ol className="passages">
            <li className="passage">
              <p className="paragraph">The fold is the three parts from the passages above: the {input}, its label and
                the text. The sample beside this passage is the same fold
                in <PartTermLink part="why-the-popover-wins">React</PartTermLink>, the library
                this site’s script is written in, which writes class
                as <code className="monospaced">className</code> and for
                as <code className="monospaced">htmlFor</code>.</p>
              <Snippet label="TS" lines={foldSamples[foldType]}/>
            </li>
            <li className="passage">
              <p className="paragraph">You want the reader to see a bar, not a {input}, so you hide the {input}.
                Position absolute takes it out of the page’s flow, so it leaves no gap. A vw is a
                hundredth of the window’s width, so a right offset of 1000vw puts the {input} ten
                window widths to the left, far off the page. Display is the property that sets how a box lays
                out what it holds, and display none would hide the {input} too, but it would also take
                the {input} out of the tab order, and a keyboard could no longer open
                the fold. Focus is the element the keyboard will act on. Off screen, the {input} still
                takes focus, still answers the space bar, and
                is still named by its label.</p>
              <Snippet label="CSS" lines={carve.unit(placementCss, '.off-screen {')}/>
              <OffScreenInputDiagram/>
            </li>
            <li className="passage">
              <p className="paragraph">The bar wears the dark look the built accordions on this tab wear, so I keep that
                look out of the bar’s own style sheet. It comes from shared classes, and the bar wears them: the classes
                sit in the element’s class attribute, so their rules apply. <code
                className="monospaced">inverse-filled</code> sets light words on a dark ground, <code
                className="monospaced">field-outlined</code> draws a hairline in the light ground’s color around each
                bar, and <code className="monospaced">attentive</code> adds a glow while the bar is pressed. The fold’s
                margin holds the bars a hairline apart. The bar’s own
                style sheet keeps the structure, the row and the padding. The samples that follow show
                both, the style sheet’s rule and then the shared classes. The attentive rule leaves out a button
                marked unavailable with <code className="monospaced">aria-disabled</code>, so that button keeps its
                focus but draws no approach color or glow.</p>
              <Snippet label="CSS" lines={lines.fromTheExhibit(carve.unit(accordionsCss, '&:not(.close) .info-label {'))}/>
              <Snippet label="CSS" lines={[
                ...carve.between(surfaceCss, '.inverse-filled {', 'background: var(--field-inverse);'),
                lines.aside('  /* …its focus, hover and disabled rules */'), lines.plain('}'), lines.blank,
                ...carve.unit(surfaceCss, '.field-outlined {'), lines.blank,
                ...carve.elided(carve.unit(surfaceCss, '.attentive:where(:not(:disabled, [aria-disabled="true"])) {'), '&:focus-visible,',
                  '&:active {', '/* …its focus and hover rules */')
              ]}/>
            </li>
            <li className="passage">
              <p className="paragraph">Each bar shows an arrow that points right while its fold is closed and down
                while it is open. The label is a flex row, which lays its children side by side: the name at one
                end, the arrow at the other. The arrow is an empty box drawn after the label’s words, with only its
                top and right borders, from the shared class <code className="monospaced">corner-after</code>; the
                style sheet sizes it and turns it 45 degrees so the corner points right. The borders are drawn in
                currentcolor, the element’s own text color, so the arrow is drawn in the words’ color. When
                the {input} is checked, the ~
                combinator picks the label after it, and the corner turns to 135 degrees and points down. The turn
                is a transition, and a transform: a transform moves pixels the browser has already painted without
                laying the page out again, so it is cheap.
              {foldMotion === 'static'
                ? ' With static the turn has no transition, so the corner turns at once.'
                : ' With reveal and the drawer, a transition sits on every bar, not on one state, so opening and closing both turn the arrow over 500 milliseconds with ease, a timing that starts slowly, speeds up, and slows again at the end.'}{foldMotion !== 'static' && <> The time is a <DemoLink to={customPropertiesDefinitionAddress}>custom property</DemoLink>, a value
                  named once and read back by
                  name: <code className="monospaced">--accordion-arrow-turn-duration</code> is named in the site’s
                  timing.css, and <code className="monospaced">var()</code> reads it here.</>}</p>
              <Snippet label="CSS" lines={[
                ...lines.fromTheExhibit(carve.unit(accordionsCss, '&:not(.close) .info-label {')), lines.blank,
                ...lines.fromTheExhibit(carve.unit(accordionsCss, '.opening-arrow::after {')), lines.blank,
                ...lines.fromTheExhibit(carve.unit(accordionsCss, '.info-toggle:checked ~ .info-label::after {')),
                ...foldMotion === 'static' ? [] : arrowTurnRules
              ]}/>
              <Snippet label="CSS" lines={carve.unit(surfaceCss, '.corner-after::after {')}/>
              <ChevronDiagram/>
            </li>
            <li className="passage">
              <p className="paragraph">A keyboard user needs to see which bar they are on. Here the {input} has the
                focus, but the label is what the reader sees, so the label
                wears <code className="monospaced">prior-approached</code>, a shared class that reads an earlier
                sibling. The :focus-visible pseudo-class picks the {input} while it has keyboard focus,
                and <code className="monospaced">:focus-visible ~ .prior-approached</code> gives the bar the approach
                color, ink for its words and a ring inside its edge. The browser treats hovering a label as hovering
                its {input}, so the class’s :hover rule lights the bar too. That rule sits inside a media
                query, <code className="monospaced">(hover: hover)</code>, which applies its rules only on a device
                whose pointer can hover, so a tap on a phone does not leave the bar lit.</p>
              <Snippet label="CSS" lines={[
                ...carve.unit(surfaceCss, '@media (hover: hover) {\n  :hover ~ .prior-approached'), lines.blank,
                ...carve.unit(surfaceCss, ':focus-visible ~ .prior-approached {')
              ]}/>
              <FocusRingDiagram/>
            </li>
            <li className="passage">
              <p className="paragraph">You want the text to slide open, not appear at once. Each fold’s panel is ten
                lines tall: the lh unit is the height of one line, so the panel grows with the text size. Closed, the
                panel’s height is 0 and overflow hidden hides the text.
              {{
                reveal: ' With reveal, the panel’s height moves over 300 milliseconds with ease-in-out, which starts slowly, speeds up and slows to a stop, opening and closing.',
                drawer: ' With the drawer, the height moves over 300 milliseconds with ease-in-out, which starts slowly, speeds up and slows to a stop, and the text slides down from under the bar.',
                static: ' With static, nothing moves: the panel is at its full height or at 0, at once.'
              }[foldMotion]}</p>
              <Snippet label="CSS" lines={[
                ...lines.fromTheExhibit(carve.unit(accordionsCss, '.info,\n    .info-text {')), lines.blank,
                ...lines.fromTheExhibit(carve.unit(accordionsCss, '.info {\n      overflow: hidden;')), lines.blank,
                ...lines.fromTheExhibit(carve.unit(accordionsCss, '.info-toggle:not(:checked) ~ .info {')),
                ...{
                  reveal: [lines.blank, ...lines.fromTheExhibit(carve.unit(handBuiltFoldMotionCss, '& .info {\n      transition: height'))],
                  drawer: [lines.blank, ...lines.fromTheExhibit(carve.unit(handBuiltFoldMotionCss, '& .info {\n      transition: height'))],
                  static: []
                }[foldMotion]
              ]}/>
            </li>
            <li className="passage">
              <p className="paragraph">Inside it, a section of the same height holds the paragraph and scrolls what
                does not fit.
              {{
                reveal: ' With reveal, the section sits at the panel’s top, so the text is uncovered from its first line down.',
                drawer: ' With the drawer, the panel lays the section out as a column set at its end, so the section’s bottom stays on the fold’s edge.',
                static: ''
              }[foldMotion]}</p>
              <Snippet label="CSS" lines={[
                ...lines.fromTheExhibit(carve.unit(accordionsCss, '.info-text {\n      overflow-y')), lines.blank,
                ...lines.fromTheExhibit(carve.unit(accordionsCss, '.info-paragraph {')),
                ...{
                  reveal: [],
                  drawer: [
                    lines.blank, ...lines.fromTheExhibit(carve.unit(accordionsCss, '.drawer & .info {')), lines.blank,
                    ...lines.fromTheExhibit(carve.unit(accordionsCss, '.drawer & .info-text {'))
                  ],
                  static: []
                }[foldMotion]
              ]}/>
            </li>
            <li className="passage">
              <p className="paragraph">The section has a tabindex of 0, so a keyboard can reach it and scroll it,
                and wears <code className="monospaced">focus-ringed</code>, so a keyboard user sees when they have
                reached it. Its bar names it through aria-labelledby, so a screen reader says which fold it is
                reading. Closed, visibility hidden takes the text out of the tab order and out of what a screen reader
                reads.
              {{
                reveal: ' With reveal, visibility moves on the same 300 milliseconds and changes at the visible end, so a closing panel keeps its text until it is shut.',
                drawer: ' With the drawer, visibility moves on the same 300 milliseconds and changes at the visible end, so a closing panel keeps its text until it is shut.',
                static: ''
              }[foldMotion]}</p>
              <Snippet label="CSS" lines={carve.unit(surfaceCss, '.focus-ringed {')}/>
              {foldMotion !== 'static' &&
                <Snippet label="CSS" lines={lines.fromTheExhibit(carve.unit(handBuiltFoldMotionCss, '& .info {\n      transition: height'))}/>}
            </li>
            {foldType === 'exclusive' && <li className="passage">
              <p className="paragraph">Every radio in the build has the name group, so checking a fold unchecks the
                last one, and the rule that collapses unchecked text closes it. The arrow keys move the
                choice within a group, so a keyboard opens each fold it passes.</p>
              <RadioGroupDiagram/>
            </li>}
            {foldType === 'exclusive' && <li className="passage">
              <p className="paragraph">A checked radio stays checked when you press it again, so a fold cannot close
                itself. So the list starts with a Close radio, checked at first, and choosing it unchecks
                whichever fold was open.</p>
              <Snippet label="HTML" lines={lines.fromTheExhibit(carve.between(exclusiveAccordionSource, '<li className="fold close">', '</li>'))}/>
            </li>}
            {foldType === 'exclusive' && <li className="passage">
              <p className="paragraph">The Close bar is shorter than the others and has no text beneath it, so it
                gets its own rule. The bar is a flex row that stretches its label to the bar’s height,
                and <code className="monospaced">width: 100%</code> gives the label the bar’s width, so a press
                anywhere on the bar counts. The label is a flex row of its own that centers its one word. On a touch
                screen
                its <code className="monospaced">reachable</code> class makes it at least 44px tall, and the bar grows
                with it. Its label wears the same dark look as the other bars, without their arrow, so it answers a
                press the same way.</p>
              <Snippet label="CSS" lines={lines.fromTheExhibit(carve.unit(accordionsCss, '&.close {'))}/>
            </li>}
            <li className="passage">
              <p className="paragraph">A screen reader announces each fold as what its markup says it is:
                {announcements[foldType]}</p>
            </li>
          </ol>
        </details>
      </li>
    </ol>
  </>;
};
