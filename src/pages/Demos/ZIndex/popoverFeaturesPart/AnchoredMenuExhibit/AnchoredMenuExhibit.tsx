import {FC, useId} from 'react';
import {Choice, PillGlider} from '@components/PillGlider';
import {classes} from '@components';
import {usePage} from '@page/pageWindow';
import {usePopoverClosing} from '@page/popoverClosing';
import {DemoButton} from '@pages/Demos/DemoButton';
import {useControls} from '../../../readerSettings/useControls';
import {sortList} from './sortList';
import {carve, Line, lines, Snippet} from '@components/samples';
import {Exhibit, ResultNote} from '../../../Exhibit';
import {useExhibitStep} from '../../../exhibitSteps';
import {popoverDefaultRule} from '../../popoverDefaultRule';
import sheet from './AnchoredMenuExhibit.css?sample';
import '../../ZIndex.css';
import '../../../LittleWindow.css';
import '../../LittlePage.css';
import './AnchoredMenuExhibit.css';
import '@pages/Demos/LittleButton.css';

type Step = 'popover' | 'anchor' | 'second-placement';

const steps: Choice<Step>[] = [
  {words: 'A popover', value: 'popover'},
  {words: 'Anchor it', value: 'anchor'},
  {words: 'A second placement', value: 'second-placement'}
];

type StepExplanation = {
  windowCaption: string; anchored: boolean; flips: boolean; rules: Line[]; verdict: string; placementReason: string;
};

const markup: Line[] = [
  lines.plain('<button class="sort-by" popovertarget="sort">'),
  lines.plain('  Sort by'),
  lines.plain('</button>'),
  lines.plain('<ul id="sort" class="sort-list" popover>…</ul>')
];

const listMarginRule: Line[] = lines.fromTheExhibit(carve.unit(sheet, '.sort-list {\n        margin'));

const anchorRules: Line[] = lines.fromTheExhibit([
  ...carve.unit(sheet, '.sort-by {'),
  ...carve.unit(sheet, '.sort-list {\n            position-anchor')
]);

const explanations: Record<Step, StepExplanation> = {
  popover: {
    windowCaption: 'The window',
    anchored: false,
    flips: false,
    rules: [...popoverDefaultRule, lines.blank, ...listMarginRule],
    verdict: 'The list opens in the middle of the window and stays there when the page scrolls.',
    placementReason: 'The list is a popover. We have not placed it against its button yet, so the browser’s own rule centers it in the window. This site’s reset zeroes a list’s margin and takes that centering away, so the list gets margin: auto back.'
  },
  anchor: {
    windowCaption: 'The window · scroll the page inside it',
    anchored: true,
    flips: false,
    rules: [
      ...listMarginRule, lines.blank,
      ...lines.marked(anchorRules)
    ],
    verdict: 'The list opens below its button and follows it. Near the bottom of the window, the list runs past the edge.',
    placementReason: 'anchor-name gives the button a name. position-anchor tells the list which name to place itself against, and position-area: block-end puts the list on the side below that anchor. Scroll the little page up and down: while the button is in view, the list goes wherever the button goes, past the bottom edge of the window too. position-visibility starts as anchors-visible, so Chromium and Safari stop drawing the list once its button scrolls wholly out of the little page, and draw it again when the button comes back. No browser hides it while the button is under the site’s bars, so the site closes the list itself once its button scrolls out of view. These rules work because the list is a popover, which the browser’s own rule already positions; a list that isn’t one needs position: absolute or fixed of its own.'
  },
  'second-placement': {
    windowCaption: 'The window · scroll your own page to flip the list',
    anchored: true,
    flips: true,
    rules: [
      ...listMarginRule, lines.blank,
      ...anchorRules, lines.blank,
      ...lines.marked(lines.fromTheExhibit(carve.unit(sheet, '.sort-list {\n            position-try')))
    ],
    verdict: 'The list opens below its button. Where the button nears the bottom edge of your window, the list moves above it.',
    placementReason: 'position-try-fallbacks gives the browser a second placement to try when the first one runs past the edge of your window. flip-block is the first placement turned over from top to bottom, so the second try is above the button. Both placements are measured from the anchor, which is why the anchor came first. Scroll the page until the Sort by button nears the bottom of your window: the list runs out of room below and moves above its button. If your window is too tall for the button to get that low, make it shorter or zoom in. On a phone, when the list has no room between Sort by and the site’s bars at the bottom of the screen, it opens above Sort by.'
  }
};

const textsAbove = ['first', 'second', 'third'];
const textsBelow = ['fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth'];

export const AnchoredMenuExhibit: FC = () => {
  const {step, numberedSteps, choose} = useExhibitStep('demos-menu', steps, 'popover');
  const {windowCaption, anchored, flips, rules, verdict, placementReason} = explanations[step];
  const page = usePage();
  const closing = usePopoverClosing();
  const {parts} = useControls();
  const sortById = useId();
  const listId = useId();

  return <Exhibit name="The menu, beside its button">
    <figure className="menu-beside-its-button field">
      <p className="paragraph">A menu is a button and a list. The list opens beside the button, so it has to know where
        the button is.</p>
      <p className="paragraph">An anchor does that. An anchor is a box that another box places itself against. We name
        the button as the anchor, and the list follows it.</p>
      <fieldset>
        <legend className="drawn-legend">Build the menu</legend>
        <PillGlider name="menu" choices={numberedSteps} chosen={step} onChosen={choose}/>
      </fieldset>
      <section className="little-window outlined-card">
        <p className="little-bar captioned-bar">{windowCaption}</p>
        <section className="little-view">
          <section className={classes.of('little-page tab-stops focus-ringed', anchored && 'anchored', flips && 'flips')}
            aria-label="The little page" tabIndex={0}>
            {textsAbove.map(text =>
              <p key={text} className="little-box muted-dashed-outline rounded-corners caption">text on the page</p>)}
            <section key={`${step} ${parts}`} className="words-and-button wrapping-row plan-blue hairline-outline rounded-corners">
              <DemoButton type="button" id={sortById} popoverTarget={listId}
                onClick={event => {
                  if (anchored) sortList(page).closesOnceItsButtonLeaves(event);
                }}
                className="sort-by little-button button badged-pressable attentive">Sort
                by</DemoButton>
              <p className="paragraph">Card one</p>
              <ul id={listId} ref={closing.ref} popover="auto" aria-labelledby={sortById} onBeforeToggle={closing.onBeforeToggle}
                className="sort-list mint-raised">
                {['Newest', 'Oldest'].map(choice => <li key={choice}>
                  <DemoButton type="button" popoverTarget={listId} popoverTargetAction="hide"
                    className="little-button button badged-pressable attentive">{choice}</DemoButton>
                </li>)}
              </ul>
            </section>
            {textsBelow.map(text =>
              <p key={text} className="little-box muted-dashed-outline rounded-corners caption">text on the page</p>)}
          </section>
        </section>
      </section>
      <section className="side-by-side">
        <Snippet label="HTML" lines={markup} saysWritten/>
        <Snippet label="CSS" lines={rules}/>
      </section>
      <output className="paragraph bold" aria-label="what the list did">{verdict}</output>
      <p className="paragraph">{placementReason}</p>
      <ResultNote label="Tab order:">the little page, Sort by, then Newest and Oldest while the list is open. The list
        sits after its button in the code. The red numbers count the stops after the little page.</ResultNote>
    </figure>
    <p className="paragraph">
      <strong className="bold">The menu, beside its button.</strong> Three steps: a popover, an anchor, and a second
      placement for the edge of your window.
    </p>
  </Exhibit>;
};
