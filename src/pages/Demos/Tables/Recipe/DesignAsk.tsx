import {FC, useId} from 'react';
import {Exhibit} from '../../Exhibit';
import {cellHeadingLook} from './cellHeadingLook';
import './DesignAsk.css';

const heading = {need: 'the need', choice: 'what we choose', why: 'why'};

type Choice = Record<keyof typeof heading, string>;

const choices: Choice[] = [
  {
    need: 'The trader compares several measures over the same periods.',
    choice: 'A table.',
    why: 'Measures compared across a shared set of periods are tabular data, and a table is the element built for it: one dimension per axis, headers that name both, and a reading order assistive tech already understands.'
  },
  {
    need: 'The numbers stay current by themselves.',
    choice: 'The cells rewrite themselves in place.',
    why: 'The trader reads while the market moves. A number that changes where it sits can be read without losing their place.'
  },
  {
    need: 'The trader chooses which measures sit side by side.',
    choice: 'A column moves by its header, with the pointer or the arrow keys.',
    why: 'The trader knows where a column belongs: beside the one they compare it with. Moving it there says so in one step, with no setting to translate it into. The arrow keys make the same move without a pointer.'
  },
  {
    need: 'What matters most reaches the top, placed by the trader’s hand.',
    choice: 'A row moves by its grip, with the pointer or the arrow keys.',
    why: 'The trader knows which period matters most right now. Moving its row up says so in one step, the same way a column moves.'
  },
  {
    need: 'What matters most reaches the top, ranked by a number they choose.',
    choice: 'A menu on the column’s header.',
    why: 'Ranking is a choice among a few: highest first, lowest first, or the trader’s own order back. A menu shows those few, and its place on the header says which number it ranks by. It answers the same need as moving a row, by a number in place of the hand.'
  },
  {
    need: 'Every number is readable in full.',
    choice: 'A handle on the column’s edge.',
    why: 'How many digits a trader needs depends on the price and the day, so we cannot choose one width for them. A handle on the edge lets them set it, and its place says which column it sets.'
  },
  {
    need: 'A change shows at once.',
    choice: 'No submit button and no reload.',
    why: 'The trader said they don’t want to wait. A step to apply a change would be a wait, and a reload would lose the place they were reading.'
  }
];

const measures = ['trades', 'buys', 'sells', 'volume', 'vwap', 'change'];
const lookbacks = ['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session'];

const settled = [
  'Which measures: trades, buys, sells, volume, vwap and change.',
  'Which periods: this minute, the last 5 minutes, the last 15 minutes, this hour and the session.',
  'How much precision each number shows.',
  'How dense the table is.'
];

const unanswered = [
  'What “matters most” means to a trader: largest, newest, or most volatile.',
  'Whether an arrangement should outlive the session.',
  'What happens when a number changes while it is being read.',
  'Which measures are worth ranking at all.'
];

const headingLook = 'caption uppercase';

const headerLook = 'header-cell cell muted-rule-after muted-bar-below';
const cellNeedsLook = 'muted-rule-after muted-rule-below';
const cellLook = `cell ${cellNeedsLook}`;
const rowHeaderLook = `row-header cell ${cellNeedsLook}`;

const sketchName = 'The sketch: periods down the side, measures across the top';

const Sketch: FC = () =>
  <table className="sketched fancy-table">
    <caption className="off-screen">{sketchName}</caption>
    <thead>
      <tr className="row">
        <th className={headerLook} scope="col">lookback</th>
        {measures.map(measure =>
          <th className={`sketched-measure ${headerLook}`} scope="col" key={measure}><span
            className="sketched-name">{measure}</span></th>)}
      </tr>
    </thead>
    <tbody className="body">
      {lookbacks.map(lookback =>
        <tr className="row" key={lookback}>
          <th className={`sketched-lookback ${rowHeaderLook}`} scope="row"><span className="grip"
            aria-hidden="true">=</span>{lookback}</th>
          {measures.map(measure => <td className={cellLook} key={measure}/>)}
        </tr>)}
    </tbody>
  </table>;

export const DesignAsk: FC = () => {
  const settledId = useId();
  const unansweredId = useId();
  return <>
    <p className="paragraph pretty-wrapped">The need has a visual answer, so the next thing we make is a design:
      enough shape to argue with, before any code. What the sketch cannot answer goes back to the people asking, as
      questions, not guesses.</p>
    <p className="paragraph pretty-wrapped">We choose each piece of the design from a need, by asking what the trader
      is trying to do at that moment.</p>
    <table className="tutorial-table contained">
      <caption className="off-screen">what we choose for each need</caption>
      <thead className="tutorial-headings">
        <tr className="ink-underline">
          {Object.values(heading).map(name =>
            <th className="tutorial-cell caption uppercase" scope="col" key={name}>{name}</th>)}
        </tr>
      </thead>
      <tbody className="tutorial-rows hairline-separated">
        {choices.map(({need, choice, why}) =>
          <tr className="tutorial-row" key={choice}>
            <th className="tutorial-cell" scope="row">{need}</th>
            <td className="tutorial-cell"><span className={cellHeadingLook}>{heading.choice}</span>{' '}{choice}</td>
            <td className="tutorial-cell muted-ink"><span className={cellHeadingLook}>{heading.why}</span>{' '}{why}</td>
          </tr>)}
      </tbody>
    </table>
    <Exhibit kind="Sketch" name={sketchName}><Sketch/></Exhibit>
    <section aria-labelledby={settledId}>
      <h3 id={settledId} className={headingLook}>what the sketch settles</h3>
      <ul className="design-list bulleted">
        {settled.map(line => <li className="paragraph" key={line}>{line}</li>)}
      </ul>
    </section>
    <section aria-labelledby={unansweredId}>
      <h3 id={unansweredId} className={headingLook}>what a design cannot tell us</h3>
      <ul className="design-list bulleted">
        {unanswered.map(question => <li className="paragraph" key={question}>{question}</li>)}
      </ul>
    </section>
    <p className="paragraph pretty-wrapped">These are questions for the people asking for the feature. We ask them, and
      keep building on our best interpretation in the meantime: markup organized well is cheap to change when the
      answers arrive.</p>
  </>;
};
