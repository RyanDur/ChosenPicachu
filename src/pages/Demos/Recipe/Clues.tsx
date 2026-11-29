import {FC, ReactNode} from 'react';
import {Attribution, Quotation, Quote} from '@components/Quotation';
import {ClueOverview} from './ClueOverview';

type CluesProps = {
  quote: string;
  by: string;
  clues: [string, string][];
  verdict: ReactNode;
};

export const Clues: FC<CluesProps> = ({quote, by, clues, verdict}) => <>
  <section className="phase card rounded-corners lifted">
    <ClueOverview/>
    <Quotation>
      <Quote voice="paragraph">{quote}</Quote>
      <Attribution>{by}</Attribution>
    </Quotation>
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
