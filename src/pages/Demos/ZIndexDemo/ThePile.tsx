import {FC, Fragment, useId} from 'react';
import {useLocation} from 'react-router';
import {maybe} from '@ryandur/sand';
import {Choice, PillGlider} from '@components/PillGlider';
import {classNames} from '@components';
import * as schema from 'schemawax';
import {useSearchParamsObject} from '@navigation/search-params';
import {carve, exhibitSteps, Line, lines, LinesToMove, Snippet, Way} from '../Recipe';
import {inOrder, RaisedCard, readerSettings} from '../ReaderSettings';
import {Card, LineOrder, pileLines} from './pile-lines';
import {Exhibit, ExhibitFoot, Verdict} from '../Exhibit';
import sheet from './ThePile.css?sample';
import './ThePile.css';

type Step = 'block' | 'inline' | 'overlap' | 'z-index';
type Flow = Extract<Step, 'block' | 'inline'>;

const names: Record<RaisedCard, string> = {none: 'None', first: 'First', second: 'Second', third: 'Third'};
const steps: Choice<Step>[] = exhibitSteps.numbered([
  {words: 'Block', value: 'block'}, {words: 'Inline', value: 'inline'},
  {words: 'Overlap', value: 'overlap'}, {words: 'Z-index', value: 'z-index'}
]);
const flows: readonly Step[] = ['block', 'inline'];
const flowing = (step: Step): step is Flow => flows.includes(step);
const cardsToRaise: Choice<RaisedCard>[] = inOrder.raisedCards.map(value => ({words: names[value], value}));

const stories: Record<Step, string> = {
  block: 'Some boxes go down the page. Each one takes the whole width, so the next one starts below it. We call those blocks.',
  inline: 'Other boxes go along a line. Each one takes only the room it needs, so the next one sits beside it. When a line is full, the next box starts a new line. We call those inline.',
  overlap: 'The z is a third direction: out of the page, toward us. It only matters where boxes overlap. There the browser has to draw one box over another, so it keeps them in an order, like a pile. A group of boxes it orders that way is a stacking context. With no z-index, the order inside it is the order in the code.',
  'z-index': 'A z-index is a number that gives a box its place in its stacking context, which is why we call it an index. Give one card a z-index and it moves to the top, wherever the code lists it.'
};

const lineOf = (step: Step, raised: RaisedCard) => (card: Card): Line => {
  if (step === 'block') return lines.plain(`<p>${names[card]}</p>`);
  if (step === 'inline') return lines.plain(`<span>${names[card]}</span>`);
  return lines.plain(`<p class="${raised === card ? 'card raised' : 'card'}">${names[card]}</p>`);
};

const moreOfThePageLines: Record<Step, Line[]> = {
  block: [],
  inline: [lines.aside('<!-- more of the page -->'), lines.aside('<!-- more of the page -->')],
  overlap: [],
  'z-index': []
};

const flowRules: Record<Flow, Line[]> = {
  block: [lines.aside('/* none. A p is a block. */')],
  inline: [lines.aside('/* none. A span is inline. */')]
};

const moreOfThePage = 'more\u00a0of\u00a0the\u00a0page';

const hints: Record<Step, string> = {
  block: 'Move a line up or down and watch where its card sits.',
  inline: 'Move a line up or down and watch where its card sits.',
  overlap: 'Move a line up or down and watch the pile.',
  'z-index': 'Move a line up or down and watch the pile.'
};

const rulesShown = (raised: RaisedCard): Line[] => lines.fromTheExhibit([
  ...carve.unit(sheet, '.card {'),
  ...raised === 'none' ? [] : [lines.blank, ...carve.unit(sheet, '.raised {')]
]);

const verdictOf = (step: Step, order: LineOrder, raised: RaisedCard): string => {
  const first = names[order[0]];
  const last = names[order[order.length - 1]];
  if (step === 'block') return `${first} is at the top and ${last} is at the bottom.`;
  if (step === 'inline') return `${first} is first on the line and ${last} is last.`;
  if (raised === 'none') return `${last} is on top. It comes last in the code.`;
  return raised === order[order.length - 1]
    ? `${names[raised]} is on top. Its z-index and its place in the code agree.`
    : `${names[raised]} is on top. Its z-index outranks the order in the code.`;
};

const places = ['first', 'second', 'third'];
const movedLine = schema.object({required: {moved: schema.literalUnion('first', 'second', 'third')}});
const landedSentence = (order: LineOrder) => (card: Card): string =>
  `${names[card]}’s line is now ${places[order.indexOf(card)]} of three. `;

export const ThePile: FC = () => {
  const {pile, raised: chosen, lines: written, updateSearchParams, removeSearchParams} = useSearchParamsObject(
    {
      pile: schema.literalUnion('block', 'inline', 'overlap', 'z-index'),
      raised: readerSettings.decoders.raised,
      lines: schema.string
    },
    {raised: 'none'});
  const step = pile ?? (chosen === 'none' ? 'block' : 'z-index');
  const order = pileLines.of(written);
  const moved = maybe(movedLine.decode(useLocation().state)).map(({moved: card}) => card);
  const moveLine = (card: Card, way: Way) => {
    const reordered = pileLines.moved(order, card, way);
    const moved = {state: {moved: card}};
    if (pileLines.written(reordered) === pileLines.written(pileLines.inCode)) updateSearchParams({}, {...moved, without: ['lines']});
    else updateSearchParams({lines: pileLines.written(reordered)}, moved);
  };
  const chooseStep = (next: Step) => {
    if (next === 'block') removeSearchParams(['pile', 'raised']);
    else if (next === 'z-index') updateSearchParams({pile: next});
    else updateSearchParams({pile: next}, {without: ['raised']});
  };
  const raised = step === 'z-index' ? chosen : 'none';
  const drawingName = useId();
  const said = <span className="off-screen">{moved.map(landedSentence(order)).orElse('')}</span>;

  return <Exhibit name="The pile">
    <figure className="the-pile field">
      <p className="caption uppercase" aria-hidden="true">Step</p>
      <section className="pile-steps">
        <PillGlider label="Step" name="pile" choices={steps} chosen={step} onChosen={chooseStep} wraps/>
      </section>
      <p className="paragraph">{stories[step]}</p>
      <section className="pile-code">
        <LinesToMove order={order} names={names} lineOf={lineOf(step, raised)} after={moreOfThePageLines[step]}
          onMoved={moveLine}/>
        <Snippet label="CSS" lines={flowing(step) ? flowRules[step] : rulesShown(raised)}/>
        <p className="paragraph">{hints[step]}</p>
      </section>
      {flowing(step)
        ? <section className="pile-code">
          <p className="caption uppercase" id={drawingName}>What the browser draws</p>
          <section className={classNames('flow-drawing', step === 'inline' && 'along-a-line lines-for-padded-boxes')}
            aria-labelledby={drawingName}>
            {step === 'block'
              ? order.map(card => <p key={card} className="card hairline-edged rounded-corners">{names[card]}</p>)
              : <>
                {order.map(card => <Fragment key={card}>
                  <span className="card hairline-edged rounded-corners">{names[card]}</span> </Fragment>)}
                <span className="caption muted-ink muted-dashed-outline rounded-corners" aria-hidden="true">
                  {moreOfThePage}</span> <span className="caption muted-ink muted-dashed-outline rounded-corners" aria-hidden="true">
                  {moreOfThePage}</span>
              </>}
          </section>
          <Verdict>{said}{verdictOf(step, order, raised)}</Verdict>
        </section>
        : <section className="pile-code">
          <p className="caption uppercase" id={drawingName}>What the browser draws · one stacking context</p>
          <section className="pile-drawing" aria-labelledby={drawingName}>
            {order.map(card => <p key={card} className={classNames(
              'card piled hairline-edged rounded-corners floating', raised === card && 'raised')}>
              {names[card]}</p>)}
          </section>
          <Verdict>{said}{verdictOf(step, order, raised)}</Verdict>
        </section>}
      {step === 'z-index' && <>
        <p className="caption uppercase" aria-hidden="true">Give a z-index to</p>
        <PillGlider label="Give a z-index to" name="pile-raised" choices={cardsToRaise} chosen={chosen}
          onChosen={next => updateSearchParams({pile: 'z-index', raised: next})}/>
      </>}
    </figure>
    <ExhibitFoot><strong className="bold">The pile.</strong> Four steps: block, inline, overlap, then a
      z-index.</ExhibitFoot>
  </Exhibit>;
};
