import {FC, ReactElement} from 'react';
import {PartLink as ZIndexPartLink} from '@pages/Demos/ZIndex/partLinks';
import {useControls} from '../../readerSettings/useControls';
import {Exhibit} from '../../Exhibit';
import {FoldType} from '../../readerSettings';
import {carve, Line, lines, Sample, Snippet} from '@components/samples';
import {dealtFolds, Fold, foldInput, matchFoldType} from '../folds';
import {ExclusiveMeasuredAccordion} from './ExclusiveMeasuredAccordion';
import {InclusiveMeasuredAccordion} from './InclusiveMeasuredAccordion';
import {RememberedFoldLink} from '../partLinks';
import exclusiveMeasuredAccordionSource from './ExclusiveMeasuredAccordion.tsx?sample';
import inclusiveMeasuredAccordionSource from './InclusiveMeasuredAccordion.tsx?sample';
import foldRulesSource from './foldRules.ts?sample';
import panelSource from './MeasuredPanel/MeasuredPanel.tsx?sample';
import plainFoldSource from './plainFoldScript.ts?sample';
import accordionsCss from '../Accordions.css?sample';
import handBuiltFoldMotionCss from '../HandBuiltFoldMotion.css?sample';
import '../../Passages.css';
import '../PartDepth.css';

const sharedOpenFolds = (source: Sample): Line[] =>
  lines.fromTheExhibit(carve.elided(carve.between(source, 'const [open, dispatch] = useReducer(', '</OpenFoldsContext.Provider>;'), '<section', '</OpenFoldsContext.Provider>;', '{/* …the folds */}'));

const openFoldsSamples: Record<FoldType, Line[]> = {
  inclusive: sharedOpenFolds(inclusiveMeasuredAccordionSource),
  exclusive: sharedOpenFolds(exclusiveMeasuredAccordionSource)
};

const exhibitNames: Record<FoldType, string> = {
  inclusive: 'Accordion using checkboxes and a measured height',
  exclusive: 'Accordion using a radio group and a measured height'
};

const pressedStates: Record<FoldType, string> = {
  inclusive: 'checked or unchecked',
  exclusive: 'checked'
};

const foldMeasuredByScript: Fold[] = [{
  heading: 'measured',
  story: 'This panel is as tall as its text and carries no number: the script sets one only while the panel slides, and takes it away when the slide ends. Narrow the window and the lines wrap and the panel still fits.'
}];

export const MeasuredHeightPart: FC = () => {
  const {foldType, foldMotion} = useControls();
  const input = foldInput.of(foldType);
  return <>
    <Exhibit name="A fold measured by script">
      <p className="paragraph field">It is one fold, and its text is uncovered from the top down. Press the bar. With
        motion allowed, a script measures the text, and the style sheet slides the panel to that height. A second
        press slides it shut. With less motion asked for, it opens at once.</p>
      <figure>
        <InclusiveMeasuredAccordion className="reveal" folds={foldMeasuredByScript}/>
      </figure>
      <p className="paragraph">
        <strong className="bold">A fold measured by script.</strong> This page draws it with React, the library this
        site’s script is written in. The plain script below does the same job without React. The fold type and fold
        motion you choose don’t change this fold.
      </p>
    </Exhibit>
    <ol className="passages raised-card padded">
      <li className="passage">
        <p className="paragraph">Most of us turned next to script. A transition can move a height to a number,
          so the script supplies the number. When a fold opens, the script measures the text’s real height and gives
          the panel that height, and the style sheet’s transition moves the panel from 0 to it. Every fold
          moves the same way, short or tall, because the target is the text’s own height. When the motion
          ends, the script takes the number away, and the panel is auto again. A number left in place goes
          stale: narrow the window, the text wraps onto more lines, and a fixed height cuts it off. The plain
          script beside this passage does the whole job, with no library.</p>
        <Snippet label="TS" lines={lines.fromTheExhibit(carve.withoutImports(plainFoldSource))}/>
      </li>
      <li className="passage">
        <p className="paragraph">The script hands the height to the style sheet as a custom property
          named <code className="monospaced unbroken">--measured-height</code>. A custom property is a value the
          style sheet can read. The script also marks the panel with
          a <RememberedFoldLink>class</RememberedFoldLink>, a name a rule picks it out
          by: <code className="monospaced">sized</code>. While <code className="monospaced">sized</code> is on, a rule
          reads the number.</p>
        <Snippet label="CSS" lines={lines.fromTheExhibit(carve.unit(accordionsCss, '.info-toggle ~ .info-measured.sized {'))}/>
      </li>
      <li className="passage">
        <p className="paragraph">On a press that moves the panel, the script first pins where the slide starts. It
          writes the panel’s current height. It puts on a second
          class, <code className="monospaced">unmoving</code>, which turns off the
          height’s transition. It reads the panel’s height once and throws the number away; the read makes the
          browser apply the pinned start before it draws. Then it
          takes <code className="monospaced">unmoving</code> off and sets the end, and the
          style sheet slides between the two.</p>
        <Snippet label="CSS" lines={lines.fromTheExhibit(carve.unit(handBuiltFoldMotionCss, '.info-toggle ~ .info-measured.unmoving {'))}/>
      </li>
      <li className="passage">
        <p className="paragraph">The cost was script. The motion needs it, but whether a fold is open does not:
          the checkbox and the style sheet own that, so if the script fails, a fold still opens and closes, at
          once.</p>
        <Snippet label="CSS" lines={lines.fromTheExhibit([
          ...carve.unit(handBuiltFoldMotionCss, ':is(.reveal, .drawer) & .info-measured {'), lines.blank,
          ...carve.unit(accordionsCss, '.info-toggle:not(:checked) ~ .info-measured {')
        ])}/>
      </li>
      <li className="part-depth">
        <details aria-labelledby="measured-depth">
          <summary id="measured-depth" className="fold-bar bold">How this page builds it</summary>
          <p className="paragraph">This page builds its measured folds in React, the one at the top of the page and the
            ones below, and the passages here say what state is as they come. What changes from the plain script
            is the shape. The plain script listens for the press; the React build redraws the panel from its state, so
            the measuring runs in two steps React takes before the browser paints: the first pins where the motion
            starts, and the second sets where it ends.</p>
          <Exhibit name={exhibitNames[foldType]}>
            {matchFoldType(foldType, {
              inclusive: (): ReactElement =>
                <InclusiveMeasuredAccordion className={foldMotion} folds={dealtFolds.measured.inclusive}/>,
              exclusive: (): ReactElement =>
                <ExclusiveMeasuredAccordion className={foldMotion} folds={dealtFolds.measured.exclusive}/>
            }).orNull()}
            <p className="paragraph"><strong className="bold">Script:</strong> A few lines measure each fold’s
              height.</p>
          </Exhibit>
          <ol className="passages">
            {foldType === 'exclusive' && <li className="passage">
              <p className="paragraph">Opening one fold closes the others, and the short Close bar at the top closes
                whichever is open.</p>
            </li>}
            <li className="passage">
              <p className="paragraph">React keeps which folds are open as the accordion’s state: a value React
                keeps between draws and draws the page from. The accordion hands that state to every panel inside
                through a context, and each panel reads from it whether its own fold is open. State is taught in the
                z-index part <ZIndexPartLink
                part="why-the-popover-wins"/>, and context in <ZIndexPartLink part="lets-build-this-feature"/>.</p>
              <Snippet label="TS" lines={lines.fromTheExhibit([
                ...openFoldsSamples[foldType], lines.blank,
                ...carve.unit(foldRulesSource, 'export const foldRules')
              ])}/>
            </li>
            <li className="passage">
              <p className="paragraph">A panel keeps state of its own too: whether it is shown and, while it moves,
                the height the motion starts from, the height it ends at, and whether it has started. It changes
                that state through a reducer, sending each change with <code className="monospaced">dispatch</code>,
                as taught in the z-index part <ZIndexPartLink part="lets-build-this-feature"/>.</p>
              <Snippet label="TS" lines={lines.fromTheExhibit([
                ...carve.unit(panelSource, 'type Motion ='), lines.blank,
                ...carve.unit(panelSource, 'type Panel ='), lines.blank,
                ...carve.unit(panelSource, 'type PanelChange ='), lines.blank,
                ...carve.between(panelSource, 'const open = useOpenFolds()', 'const [{shown, motion}, dispatch] = useReducer(')
              ])}/>
            </li>
            <li className="passage">
              <p className="paragraph">A ref is a handle on the element itself. The script uses the panel’s one ref
                only to measure: the text’s height, the height the panel stands at, and whether the style sheet
                gives the height a transition at all.</p>
              <Snippet label="TS" lines={lines.fromTheExhibit([
                ...carve.between(panelSource, 'const panel = useRef<HTMLElement>(null);', 'const panel = useRef<HTMLElement>(null);'), lines.blank,
                ...carve.unit(panelSource, 'const textHeight'), lines.blank,
                ...carve.unit(panelSource, 'const standing'), lines.blank,
                ...carve.unit(panelSource, 'const moves')
              ])}/>
            </li>
            <li className="passage">
              <p className="paragraph">The script makes the moves in two layout effects, code React runs after it
                has updated the elements and before the browser paints them. The first answers a press by pinning
                where the motion starts. The second, once that start is on the page, sets where it ends. The press,
                the pinned start and the settled end are
                actions, records of what happened: <code className="monospaced">pressed</code>, <code className="monospaced">pinned</code> and <code className="monospaced">settled</code>.
                The reducer, <code className="monospaced">nextPanel</code>, makes the panel’s next state from
                each. So the script measures the panel and pins its start with no frame showing in
                between. <code className="monospaced">actions.creatorsOf</code> gives a function that takes an
                action’s name and makes the function that builds that action. Called with the action’s fields, that
                function returns the action. <code className="monospaced">reducers.from</code> makes the reducer
                from its cases. The reducer reads the action’s <code className="monospaced">type</code> and runs the
                case named for it with the panel and the action, and TypeScript
                refuses <code className="monospaced">reducers.from</code> when an action has no case.</p>
              <Snippet label="TS" lines={lines.fromTheExhibit([
                ...carve.unit(panelSource, 'const motionOnPress'), lines.blank,
                ...carve.unit(panelSource, 'const change = '), lines.blank,
                ...carve.unit(panelSource, 'const panelChange = {'), lines.blank,
                ...carve.unit(panelSource, 'const nextPanel'), lines.blank,
                ...carve.between(panelSource, 'useLayoutEffect(() => {\n    const measured', '}, [motion, open]);'), lines.blank,
                ...carve.unit(panelSource, 'const settled')
              ])}/>
            </li>
            <li className="passage">
              <p className="paragraph">The React build hands each height to the style sheet through the
                same <code className="monospaced unbroken">--measured-height</code>. The style sheet declares that
                property with <code className="monospaced">@property</code>, a rule that tells the browser what kind
                of value a custom property holds and what it is until something sets it: here a length or auto,
                starting as auto.</p>
              <Snippet label="CSS" lines={lines.fromTheExhibit(carve.unit(accordionsCss, '@property --measured-height {'))}/>
            </li>
            <li className="passage">
              <p className="paragraph">The React build marks the panel <code className="monospaced">sized</code> as
                the plain script does. While <code className="monospaced">sized</code> is on, the panel’s height
                reads <code className="monospaced unbroken">--measured-height</code>.</p>
              <Snippet label="CSS" lines={lines.fromTheExhibit(carve.unit(accordionsCss, '.info-toggle ~ .info-measured.sized {'))}/>
            </li>
            <li className="passage">
              <p className="paragraph">Closing runs the other way: the script sets the open height as the start and
                0 as the end, and the transition moves between them. The change event is the one the browser sends
                to the {input} a press has just {pressedStates[foldType]}, and to
                no other. By the time it fires, Firefox and Safari have already applied the pressed box’s new style.
                So the script pins the start first, with <code className="monospaced">unmoving</code>, as the plain
                script does.</p>
              <Snippet label="TS" lines={lines.fromTheExhibit([
                ...carve.between(panelSource, "useLayoutEffect(() => {\n    const measured = panel.current;\n    if (motion.type === 'pinned'", '}, [motion, open]);'), lines.blank,
                ...carve.unit(panelSource, 'return <section ref={panel}')
              ])}/>
              <Snippet label="CSS" lines={lines.fromTheExhibit(carve.unit(handBuiltFoldMotionCss, '.info-toggle ~ .info-measured.unmoving {'))}/>
            </li>
            <li className="passage">
              <p className="paragraph">A press while the panel moves
                keeps <code className="monospaced">sized</code> on and only sets a new end, so the
                panel turns around from where it is. If that end is where the panel already stands, no motion is
                left to run, and the script takes the number away at once.</p>
              <Snippet label="TS" lines={lines.fromTheExhibit([
                ...carve.unit(panelSource, 'const movingTo')
              ])}/>
            </li>
            {foldType === 'exclusive' && <li className="passage">
              <p className="paragraph">A radio that loses its check gets no event at all. The change event the
                pressed radio gets rises from it through the elements around it, which is called bubbling. The list
                item around the radio handles it by dispatching <code className="monospaced">opened</code> with the bar
                that names its fold. The accordion’s reducer keeps that one fold open and closes the rest, and each
                panel reads from the context whether its fold is still the open one. The radios share one name, which
                makes them one group. That name comes from <code className="monospaced">useId</code>, a React function
                that gives an id nothing else on the page has, so a second accordion on the page has a group of its
                own.</p>
              <Snippet label="TS" lines={lines.fromTheExhibit([
                ...carve.between(exclusiveMeasuredAccordionSource, 'const accordionId = useId();', '-radio-label`;'), lines.blank,
                ...carve.between(exclusiveMeasuredAccordionSource, '<li className="fold" key={heading} onChange={() => dispatch(', '<MeasuredPanel namedBy={barOf(at)}>')
              ])}/>
            </li>}
          </ol>
        </details>
      </li>
    </ol>
  </>;
};
