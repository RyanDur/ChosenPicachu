import {FC, ReactNode, useId} from 'react';
import * as schema from 'schemawax';
import {is, not} from '@ryandur/sand';
import {classes, useHydrated} from '@components';
import {Choice, PillGlider} from '@components/PillGlider';
import {useDecodedSearchParams} from '@navigation/search-params';
import {usePopoverClosing} from '@page/popoverClosing';
import {carve, Line, lines, Snippet, useExhibitStep} from '../Recipe';
import {Exhibit, ResultLine} from '../Exhibit';
import {PartTermLink} from './PartTermLink';
import {TextOnThePage} from './TextOnThePage';
import {theBrowsersOwnRule} from './the-browsers-own-rule';
import sheet from './MenuInTheTopLayer.css?sample';
import './ZIndexDemo.css';
import '../LittleWindow.css';
import './MenuInTheTopLayer.css';
import '@pages/Demos/LittleButton.css';

type Place = 'left-alone' | 'top-corner' | 'bottom-middle' | 'bottom-corner';

const places: Choice<Place>[] = [
  {words: 'left alone', value: 'left-alone'},
  {words: 'top corner', value: 'top-corner'},
  {words: 'bottom middle', value: 'bottom-middle'},
  {words: 'bottom corner', value: 'bottom-corner'}
];

type Placed = {verdict: string; howItGotThere: ReactNode; whereWeMeetIt: string; rules: Line[]};

const markup = (place: Place): Line[] => [
  lines.plain('<section class="card one">'),
  ...lines.marked([
    lines.plain('  <button popovertarget="sort">'),
    lines.plain('    Sort by'),
    lines.plain('  </button>'),
    lines.plain(`  <ul id="sort" class="${classes.of('sort-list', place !== 'left-alone' && place)}" popover>…</ul>`)
  ]),
  lines.plain('</section>'),
  lines.plain('<section class="card two">…</section>')
];

const ourRule = (selector: string): Line[] => [
  lines.plain('/* our rule */'),
  ...lines.marked(lines.fromTheExhibit(carve.unit(sheet, selector)))
];

const theAnchorComesLater =
  'To place the list against its button we need an anchor, and the steps further down this page use one.';

const placed: Record<Place, Placed> = {
  'left-alone': {
    verdict: 'The list opens over both cards, with no z-index of its own. It sits in the middle of the window.',
    howItGotThere: <>We leave the placement alone, so the browser’s own rule centers the list in the window. This
      site’s reset zeroes a list’s margin and takes that centering away, so the list gets <code
      className="monospaced">margin: auto</code> back.</>,
    whereWeMeetIt: 'A notice that belongs to the whole page.',
    rules: lines.marked(lines.fromTheExhibit(carve.unit(sheet, '.sort-list {')))
  },
  'top-corner': {
    verdict: 'The list opens in the window’s top right corner, over the page.',
    howItGotThere: <><code className="monospaced">inset</code> moves the box’s edges: <code
      className="monospaced">--base-x-2</code>, 16px at the default text size, from the top and from the right, and
      auto for the other two. Once an edge is auto, the browser treats the auto margins as zero, so the list is no
      longer centered. {theAnchorComesLater}</>,
    whereWeMeetIt: 'A banner or a notice in the corner of the window.',
    rules: ourRule('.sort-list.top-corner {')
  },
  'bottom-middle': {
    verdict: 'The list opens at the bottom of the window, centered from side to side.',
    howItGotThere: <>We leave <code className="monospaced">inset</code> alone and change only the margin. The top margin
      stays auto and takes all the spare room, so the list rests <code className="monospaced">--base-x-2</code>, 16px
      at the default text size, above the bottom of the window, still centered from side to
      side. {theAnchorComesLater}</>,
    whereWeMeetIt: 'A toast, the short message that rises from the bottom of the window.',
    rules: ourRule('.sort-list.bottom-middle {')
  },
  'bottom-corner': {
    verdict: 'The list opens in the window’s bottom left corner.',
    howItGotThere: <>We name two edges by themselves. <code className="monospaced">top: auto</code> and <code
      className="monospaced">right: auto</code> let go of the top and the right, and a margin of <code
      className="monospaced">--base-x-2</code>, 16px at the default text size, holds the list off the bottom and the
      left. {theAnchorComesLater}</>,
    whereWeMeetIt: 'A help button’s panel, or a cookie notice.',
    rules: ourRule('.sort-list.bottom-corner {')
  }
};

const cardOneRule: Line[] =
  lines.marked(lines.fromTheExhibit(carve.unit(sheet, '.one {\n            position: relative')));

const cardOneRises = 'Card one now rises over card two’s edge, and the list stays above both.';

const comparedWith = {
  cardOneAsItIs: 'nothing. The top layer is above every stacking context on the page.',
  cardOneRaised: 'nothing. Card two has no z-index, so card one’s 9999 has nothing to be compared with. Position alone lifts card one over card two’s edge, and the list is above both in the top layer.'
};

export const MenuInTheTopLayer: FC = () => {
  const {'demos-card-one-z': cardOneZ, keep, without} = useDecodedSearchParams({
    'demos-card-one-z': schema.literalUnion('9999')
  });
  const raised = is(cardOneZ);
  const {step: place, choose} = useExhibitStep('demos-list-at', places, 'left-alone');
  const {verdict, howItGotThere, whereWeMeetIt, rules} = placed[place];
  const hydrated = useHydrated();
  const sortById = useId();
  const listId = useId();
  const closing = usePopoverClosing();

  return <Exhibit name="The menu in the top layer">
    <figure className="menu-in-the-top-layer field">
      <p className="paragraph">A popover is a box the browser shows on top of everything else on the page, and takes
        away again, with no script of ours. Menus, tooltips and banners are the usual ones. Two attributes make
        one. <code className="monospaced">popover</code> on the list says the list is a popover,
        and <code className="monospaced">popovertarget</code> on the button says which popover the button opens.</p>
      <p className="paragraph">The browser draws an open popover in the top layer, a layer of its own above the whole
        page. No stacking context holds the top layer, so no z-index on the page competes with it. The list stays where
        we wrote it, inside its card, so the Tab key reaches it right after its button.</p>
      <p className="paragraph">The top layer changes where the list sits. It no longer sits under its button. The
        browser’s own <PartTermLink part="why-third-is-on-top">rule</PartTermLink> pins a popover to the window’s edges
        with <code className="monospaced">inset: 0</code>, sizes it to its content, and <code
        className="monospaced">margin: auto</code> centers it between those edges. We can write over any of them.</p>
      <p className="caption uppercase" aria-hidden="true">Place the list</p>
      <fieldset>
        <legend className="off-screen">Place the list</legend>
        <PillGlider name="list-at" choices={places} chosen={place} onChosen={choose}/>
      </fieldset>
      <section className="little-window card hairline-outline rounded-corners">
        <p className="little-bar caption uppercase field hairline-rule-below">The window</p>
        <section className="little-view">
          <section className={classes.of('little-page tab-stops focus-ringed', raised && 'card-one-raised')}
            aria-label="The little page" tabIndex={0}>
            <TextOnThePage/>
            <section className="one little-card words-and-button wrapping-row plan-blue hairline-outline rounded-corners">
              <button type="button" tabIndex={0} id={sortById} popoverTarget={listId}
                className="little-button button card-pressable ink attentive paragraph badge-before alarm-badge-before">Sort
                by</button>
              <p className="paragraph">Card one</p>
              <ul id={listId} ref={closing.ref} popover="auto" aria-labelledby={sortById} className={classes.of('sort-list mint-raised', place !== 'left-alone' && place)}
                onBeforeToggle={closing.onBeforeToggle}>
                {['Newest', 'Oldest'].map(choice => <li key={choice}>
                  <button type="button" tabIndex={0} popoverTarget={listId} popoverTargetAction="hide"
                    className="little-button button card-pressable ink attentive paragraph badge-before alarm-badge-before">{choice}</button>
                </li>)}
              </ul>
            </section>
            <section className="two little-card words-and-button wrapping-row plan-rose hairline-outline rounded-corners">
              <p className="paragraph">Card two</p>
              <button type="button" tabIndex={0}
                className="little-button button card-pressable ink attentive paragraph badge-before alarm-badge-before">Open</button>
            </section>
          </section>
        </section>
      </section>
      <label className="raise-card-one reachable">
        <input type="checkbox" checked={raised} disabled={not(hydrated)}
          onChange={({currentTarget}) => currentTarget.checked
            ? keep({'demos-card-one-z': '9999'})
            : without(['demos-card-one-z'])}/>
        <span>Curious whether a z-index changes any of this? Give card one <code
          className="monospaced">z-index: 9999</code>.</span>
      </label>
      <section className="side-by-side">
        <Snippet label="HTML" lines={markup(place)} saysWritten/>
        <Snippet label="CSS" lines={[...(raised ? [...cardOneRule, lines.blank] : []), ...theBrowsersOwnRule,
          lines.blank, ...rules]}/>
      </section>
      <output className="paragraph bold" aria-label="what the list did">{raised ? `${verdict} ${cardOneRises}` : verdict}</output>
      <p className="paragraph">{howItGotThere}</p>
      <ResultLine label="Where we meet it:">{whereWeMeetIt}</ResultLine>
      <ResultLine label="Compared with:">{raised ? comparedWith.cardOneRaised : comparedWith.cardOneAsItIs}</ResultLine>
      <p className="paragraph"><strong className="bold">Tab order:</strong> the little page, Sort by, then Newest and
        Oldest while the list is open, then Open. The list never leaves its place in the code, so the order stays
        right. The red numbers count the stops after the little page.</p>
      <p className="paragraph"><strong className="bold">Opening and closing:</strong> the browser opens and closes the
        list with no script, closes it on Escape or a click outside, and gives focus back to the button when focus was
        in the list.</p>
    </figure>
    <p className="paragraph">
      <strong className="bold">The menu in the top layer.</strong> The list is a popover. Leave it where the browser
      puts it, or place it in the window with inset, with margin, or with one edge at a time.
    </p>
  </Exhibit>;
};
