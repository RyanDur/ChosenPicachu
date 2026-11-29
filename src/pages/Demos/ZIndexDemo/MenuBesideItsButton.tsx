import {FC, useId} from 'react';
import {Choice, PillGlider} from '@components/PillGlider';
import {classNames} from '@components';
import {carve, Line, lines, Snippet, useExhibitStep} from '../Recipe';
import {Exhibit, ExhibitFoot, ResultLine, Verdict} from '../Exhibit';
import sheet from './MenuBesideItsButton.css?sample';
import './ZIndexDemo.css';
import './LittleWindow.css';
import './MenuBesideItsButton.css';

type Step = 'popover' | 'anchor';

const steps: Choice<Step>[] = [
  {words: 'A popover', value: 'popover'},
  {words: 'Anchor it', value: 'anchor'}
];

type Told = {bar: string; placement: string; rules: Line[]; verdict: string; how: string};

const markup: Line[] = [
  lines.plain('<button class="sort-by" popovertarget="sort">'),
  lines.plain('  Sort by'),
  lines.plain('</button>'),
  lines.plain('<ul id="sort" class="sort-list" popover>…</ul>')
];

const theBrowsersOwnRule: Line[] = [
  '/* the browser’s own rule */',
  '[popover] {',
  '  position: fixed;',
  '  inset: 0;',
  '  margin: auto;',
  '}'
].map(lines.plain);

const told: Record<Step, Told> = {
  popover: {
    bar: 'The window',
    placement: 'placed-by-the-browser',
    rules: [
      ...theBrowsersOwnRule, lines.blank,
      ...lines.fromTheExhibit(carve.unit(sheet, '.placed-by-the-browser .sort-list {'))
    ],
    verdict: 'The list opens in the middle of the window and stays there when the page scrolls.',
    how: 'The list is a popover. We have not placed it yet, so the browser’s own rule centers it in the window.'
  },
  anchor: {
    bar: 'The window · scroll the page inside it',
    placement: 'anchored',
    rules: lines.marked(lines.fromTheExhibit([
      ...carve.unit(sheet, '.sort-by {'),
      ...carve.unit(sheet, '.sort-list {\n            position-anchor')
    ])),
    verdict: 'The list opens below its button and follows it. Near the bottom of the window, the list runs past the edge.',
    how: 'anchor-name gives the button a name. position-anchor tells the list which name to place itself against, and position-area: block-end puts the list on the side below that anchor. Scroll the little page up and down: the list goes wherever the button goes, past the bottom edge of the window too.'
  }
};

const littleButton = 'button card hairline-outline rounded-corners paragraph ink attentive reachable badge-before alarm-badge-before';

const TextOnThePage: FC = () =>
  <p className="little-box muted-dashed-outline rounded-corners caption">text on the page</p>;

const textsAbove = ['first', 'second', 'third', 'fourth', 'fifth'];
const textsBelow = ['sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh'];

export const MenuBesideItsButton: FC = () => {
  const {step, numberedSteps, choose} = useExhibitStep('menu', steps, 'popover');
  const {bar, placement, rules, verdict, how} = told[step];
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
        <p className="little-bar caption uppercase field hairline-rule-below">{bar}</p>
        <section className="little-view">
          <section className={classNames('little-page tab-stops focus-ringed', placement)}
            aria-label="The little page" tabIndex={0}>
            {textsAbove.map(text => <TextOnThePage key={text}/>)}
            <section className="little-card plan-blue hairline-outline rounded-corners">
              <button type="button" tabIndex={0} id={sortById} popoverTarget={listId}
                className={classNames('sort-by', littleButton)}>Sort by</button>
              <p className="paragraph">Card one</p>
              <ul id={listId} popover="auto" aria-labelledby={sortById}
                className="sort-list plan-mint hairline-outline rounded-corners lifted">
                {['Newest', 'Oldest'].map(choice => <li key={choice}>
                  <button type="button" tabIndex={0} popoverTarget={listId} popoverTargetAction="hide"
                    className={littleButton}>{choice}</button>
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
      <p className="paragraph">{how}</p>
      <ResultLine label="Tab order:">Sort by, then Newest and Oldest. The list sits after its button in the
        code.</ResultLine>
    </figure>
    <ExhibitFoot>
      <strong className="bold">The menu, beside its button.</strong> Two steps: a popover, then an anchor.
    </ExhibitFoot>
  </Exhibit>;
};
