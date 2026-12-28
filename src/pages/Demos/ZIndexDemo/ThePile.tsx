import {FC, Fragment, useId} from 'react';
import {Choice, PillGlider} from '@components/PillGlider';
import {classes} from '@components';
import {carve, exhibitSteps, Line, lines, Snippet} from '../Recipe';
import {inOrder, RaisedCard} from '../ReaderSettings';
import {Card, CardLines} from './pile-lines';
import {pileCode} from './pile-code';
import {PileLines} from './PileLines';
import {Step, usePile} from './usePile';
import {Flow, pileSteps} from './pile-steps';
import {Exhibit} from '../Exhibit';
import sheet from './ThePile.css?sample';
import './ZIndexDemo.css';
import './ThePile.css';

const {names} = pileCode;
const steps: Choice<Step>[] = exhibitSteps.numbered([
  {words: 'Block', value: 'block'}, {words: 'Inline', value: 'inline'},
  {words: 'Overlap', value: 'overlap'}, {words: 'Z-index', value: 'z-index'}
]);
const cardsToRaise: Choice<RaisedCard>[] = inOrder.raisedCards.map(value => ({words: names[value], value}));

const stories: Record<Step, string> = {
  block: 'Some boxes go down the page. Each one takes the whole width, so the next one starts below it. We call those blocks.',
  inline: 'Other boxes go along a line. Each one takes only the room it needs, so the next one sits beside it. When a line is full, the next box starts a new line. We call those inline.',
  overlap: 'The z is a third direction: out of the page, toward us. It only matters where boxes overlap. There the browser has to draw one box over another, so it keeps them in an order, like a pile. A group of boxes it orders that way is a stacking context. With no z-index, the order inside it is the order in the code.',
  'z-index': 'A z-index is a number that gives a box its place in its stacking context, which is why we call it an index. Give one card a z-index and it moves to the top, wherever the code lists it.'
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

const cardRule = carve.unit(sheet, '.card {');

const rulesShown: Record<Exclude<Step, Flow>, (raised: RaisedCard) => Line[]> = {
  overlap: () => lines.fromTheExhibit(lines.markedAt(cardRule, 'position: absolute;')),
  'z-index': raised => lines.fromTheExhibit(raised === 'none'
    ? cardRule
    : [...cardRule, lines.blank, ...lines.markedAt(carve.unit(sheet, '.raised {'), 'z-index: 1;')])
};

const verdictOf = (step: Step, cardLines: CardLines, raised: RaisedCard): string => {
  const first = names[cardLines[0]];
  const last = names[cardLines[cardLines.length - 1]];
  if (step === 'block') return `${first} is at the top and ${last} is at the bottom.`;
  if (step === 'inline') return `${first} is first on the line and ${last} is last.`;
  if (raised === 'none') return `${last} is on top. It comes last in the code.`;
  return raised === cardLines[cardLines.length - 1]
    ? `${names[raised]} is on top. Its z-index and its place in the code agree.`
    : `${names[raised]} is on top. Its z-index outranks the order in the code.`;
};

const places = ['first', 'second', 'third'];
const landedSentence = (cardLines: CardLines) => (card: Card): string =>
  `${names[card]}’s line is now ${places[cardLines.indexOf(card)]} of three. `;

export const ThePile: FC = () => {
  const {step, chosen, raised, cardLines, moved, chooseStep, raise} = usePile();
  const drawingName = useId();
  const said = <span className="off-screen">{moved.map(landedSentence(cardLines)).orElse('')}</span>;

  return <Exhibit name="The pile">
    <figure className="the-pile code-beside-drawing field">
      <p className="caption uppercase" aria-hidden="true">Step</p>
      <fieldset>
        <legend className="off-screen">Step</legend>
        <PillGlider name="pile" choices={steps} chosen={step} onChosen={chooseStep}/>
      </fieldset>
      <p className="paragraph">{stories[step]}</p>
      <section className="beside">
        <PileLines/>
        <Snippet label="CSS" lines={pileSteps.flowing(step) ? flowRules[step] : rulesShown[step](raised)} saysWritten={pileSteps.flowing(step)}/>
        <p className="paragraph">{hints[step]}</p>
      </section>
      {pileSteps.flowing(step)
        ? <section className="beside">
          <p className="caption uppercase" id={drawingName}>What the browser draws</p>
          <section className={classes.of('flow-drawing', step === 'inline' && 'along-a-line lines-for-padded-boxes')}
            aria-labelledby={drawingName}>
            {step === 'block'
              ? cardLines.map(card => <p key={card} className="card hairline-edged rounded-corners">{names[card]}</p>)
              : <>
                {cardLines.map(card => <Fragment key={card}>
                  <span className="card hairline-edged rounded-corners">{names[card]}</span> </Fragment>)}
                <span className="caption muted-ink muted-dashed-outline rounded-corners" aria-hidden="true">
                  {moreOfThePage}</span> <span className="caption muted-ink muted-dashed-outline rounded-corners" aria-hidden="true">
                  {moreOfThePage}</span>
              </>}
          </section>
          <output className="paragraph bold">{said}{verdictOf(step, cardLines, raised)}</output>
        </section>
        : <section className="beside">
          <p className="caption uppercase" id={drawingName}>What the browser draws · one stacking context</p>
          <section className="pile-drawing" aria-labelledby={drawingName}>
            {cardLines.map(card => <p key={card} className={classes.of(
              'piled card hairline-edged rounded-corners floating', raised === card && 'raised')}>
              {names[card]}</p>)}
          </section>
          <output className="paragraph bold">{said}{verdictOf(step, cardLines, raised)}</output>
        </section>}
      {step === 'z-index' && <>
        <p className="caption uppercase" aria-hidden="true">Give a z-index to</p>
        <fieldset>
          <legend className="off-screen">Give a z-index to</legend>
          <PillGlider name="pile-raised" choices={cardsToRaise} chosen={chosen}
            onChosen={raise}/>
        </fieldset>
      </>}
    </figure>
    <p className="paragraph"><strong className="bold">The pile.</strong> Four steps: block, inline, overlap, then a
      z-index.</p>
  </Exhibit>;
};
