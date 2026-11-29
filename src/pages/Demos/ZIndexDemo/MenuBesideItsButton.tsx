import {FC, useId} from 'react';
import {Choice, PillGlider} from '@components/PillGlider';
import {classNames} from '@components';
import {carve, Line, lines, Snippet, useExhibitStep} from '../Recipe';
import {Exhibit, ExhibitFoot, ResultLine, Verdict} from '../Exhibit';
import {LittleButton} from './LittleButton';
import {TextOnThePage} from './TextOnThePage';
import {theBrowsersOwnRule} from './the-browsers-own-rule';
import sheet from './MenuBesideItsButton.css?sample';
import './ZIndexDemo.css';
import './LittleWindow.css';
import './MenuBesideItsButton.css';

type Step = 'popover' | 'anchor';

const steps: Choice<Step>[] = [
  {words: 'A popover', value: 'popover'},
  {words: 'Anchor it', value: 'anchor'}
];

type Told = {windowCaption: string; anchored: boolean; rules: Line[]; verdict: string; whyItLandsThere: string};

const markup: Line[] = [
  lines.plain('<button class="sort-by" popovertarget="sort">'),
  lines.plain('  Sort by'),
  lines.plain('</button>'),
  lines.plain('<ul id="sort" class="sort-list" popover>…</ul>')
];

const theListsMargin: Line[] = lines.fromTheExhibit(carve.unit(sheet, '.sort-list {\n        margin'));

const told: Record<Step, Told> = {
  popover: {
    windowCaption: 'The window',
    anchored: false,
    rules: [...theBrowsersOwnRule, lines.blank, ...theListsMargin],
    verdict: 'The list opens in the middle of the window and stays there when the page scrolls.',
    whyItLandsThere: 'The list is a popover. We have not placed it against its button yet, so the browser’s own rule centers it in the window. This site’s reset zeroes a list’s margin and takes that centering away, so the list gets margin: auto back.'
  },
  anchor: {
    windowCaption: 'The window · scroll the page inside it',
    anchored: true,
    rules: [
      ...theListsMargin, lines.blank,
      ...lines.marked(lines.fromTheExhibit([
        ...carve.unit(sheet, '.sort-by {'),
        ...carve.unit(sheet, '.sort-list {\n            position-anchor')
      ]))
    ],
    verdict: 'The list opens below its button and follows it. Near the bottom of the window, the list runs past the edge.',
    whyItLandsThere: 'anchor-name gives the button a name. position-anchor tells the list which name to place itself against, and position-area: block-end puts the list on the side below that anchor. Scroll the little page up and down: while the button is in view, the list goes wherever the button goes, past the bottom edge of the window too. These rules work because the list is a popover, which the browser’s own rule already positions; a list that isn’t one needs position: absolute or fixed of its own.'
  }
};

const textsAbove = ['first', 'second'];
const textsBelow = ['third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'];

export const MenuBesideItsButton: FC = () => {
  const {step, numberedSteps, choose} = useExhibitStep('menu', steps, 'popover');
  const {windowCaption, anchored, rules, verdict, whyItLandsThere} = told[step];
  const sortById = useId();
  const listId = useId();

  return <Exhibit name="The menu, beside its button">
    <figure className="menu-beside-its-button field">
      <p className="paragraph">A menu is a button and a list. The list opens beside the button, so it has to know where
        the button is.</p>
      <p className="paragraph">An anchor does that. An anchor is a box that another box places itself against. We name
        the button as the anchor, and the list follows it.</p>
      <p className="caption uppercase" aria-hidden="true">Build the menu</p>
      <PillGlider label="Build the menu" name="menu" choices={numberedSteps} chosen={step} onChosen={choose} wraps/>
      <section className="little-window card hairline-outline rounded-corners">
        <p className="little-bar caption uppercase field hairline-rule-below">{windowCaption}</p>
        <section className="little-view">
          <section className={classNames('little-page tab-stops focus-ringed', anchored && 'anchored')}
            aria-label="The little page" tabIndex={0}>
            {textsAbove.map(text => <TextOnThePage key={text}/>)}
            <section className="words-and-button plan-blue hairline-outline rounded-corners">
              <LittleButton id={sortById} popoverTarget={listId} className="sort-by">Sort by</LittleButton>
              <p className="paragraph">Card one</p>
              <ul id={listId} popover="auto" aria-labelledby={sortById}
                className="sort-list plan-mint hairline-outline rounded-corners lifted">
                {['Newest', 'Oldest'].map(choice => <li key={choice}>
                  <LittleButton popoverTarget={listId} popoverTargetAction="hide">{choice}</LittleButton>
                </li>)}
              </ul>
            </section>
            {textsBelow.map(text => <TextOnThePage key={text}/>)}
          </section>
        </section>
      </section>
      <section className="side-by-side">
        <Snippet label="HTML" lines={markup}/>
        <Snippet label="CSS" lines={rules}/>
      </section>
      <Verdict aria-label="what the list did">{verdict}</Verdict>
      <p className="paragraph">{whyItLandsThere}</p>
      <ResultLine label="Tab order:">the little page, Sort by, then Newest and Oldest while the list is open. The list
        sits after its button in the code. The red numbers count the stops after the little page.</ResultLine>
    </figure>
    <ExhibitFoot>
      <strong className="bold">The menu, beside its button.</strong> Two steps: a popover, then an anchor.
    </ExhibitFoot>
  </Exhibit>;
};
