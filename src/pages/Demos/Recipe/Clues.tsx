import {FC, ReactNode} from 'react';
import {needHeading} from '@pages/Demos/headings';
import {ClueOverview} from './ClueOverview';

type CluesProps = {
  quote: string;
  by: string;
  clues: [string, string][];
  verdict: ReactNode;
  headedByThePart?: boolean;
};

export const Clues: FC<CluesProps> = ({quote, by, clues, verdict, headedByThePart = false}) => <>
  <section className="phase card rounded-corners lifted"
    aria-labelledby={headedByThePart ? undefined : needHeading.id}>
    {headedByThePart ? null : <h3 id={needHeading.id} className="phase-title title">{needHeading.title}</h3>}
    <ClueOverview/>
    <figure className="feedback">
      <blockquote className="quote paragraph italic trim-bar-beside">{quote}</blockquote>
      <figcaption className="attribution caption muted-ink">{by}</figcaption>
    </figure>
    <table className="tutorial-table contained">
      <caption className="off-screen">the clues</caption>
      <thead className="tutorial-headings">
        <tr className="ink-underline">
          <th className="tutorial-cell caption uppercase" scope="col">the clue</th>
          <th className="tutorial-cell caption uppercase" scope="col">what it tells you</th>
        </tr>
      </thead>
      <tbody className="tutorial-rows hairline-separated">
        {clues.map(([clue, tells]) =>
          <tr className="tutorial-row" key={clue}>
            <th className="tutorial-cell clue italic" scope="row">“{clue}”</th>
            <td className="tutorial-cell muted-ink">{tells}</td>
          </tr>)}
      </tbody>
    </table>
  </section>
  <p className="verdict sub-title">{verdict}</p>
</>;
