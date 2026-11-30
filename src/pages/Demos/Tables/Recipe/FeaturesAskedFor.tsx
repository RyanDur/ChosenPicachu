import {FC, PropsWithChildren} from 'react';

const heading = {feature: 'the feature', askedFor: 'asked for by', mouse: 'by mouse', keyboard: 'by keyboard'};

type Feature = Record<keyof typeof heading, string>;

const features: Feature[] = [
  {feature: 'Move a column', askedFor: '“comparing side by side”', mouse: 'drag the header', keyboard: 'nudge with arrows'},
  {feature: 'Move a row', askedFor: '“arranged the way I think”', mouse: 'drag the grip', keyboard: 'nudge with arrows'},
  {feature: 'Order the rows by a measure', askedFor: '“what matters most on top”', mouse: 'a menu on the header', keyboard: 'the same menu, focused'},
  {feature: 'Widen a column', askedFor: 'precision they can actually read', mouse: 'drag the edge', keyboard: 'arrows on the handle'}
];

const CellHeading: FC<Required<PropsWithChildren>> = ({children}) =>
  <span className="cell-heading caption uppercase">{children}</span>;

export const FeaturesAskedFor: FC = () =>
  <>
    <p className="paragraph pretty-wrapped">
      Parts 1 to 3 find what the trader asked for. Parts 4 and 5 build the live table, and parts 6 to 8 add features,
      each one traceable to something the trader said. The machine has a mouse and a keyboard, so every arrangement a
      pointer can make, a key can make too.
    </p>
    <table className="tutorial-table contained">
      <caption className="off-screen">the features</caption>
      <thead className="tutorial-headings">
        <tr className="ink-underline">
          {Object.values(heading).map(name =>
            <th className="tutorial-cell caption uppercase" scope="col" key={name}>{name}</th>)}
        </tr>
      </thead>
      <tbody className="tutorial-rows hairline-separated">
        {features.map(({feature, askedFor, mouse, keyboard}) =>
          <tr className="tutorial-row" key={feature}>
            <th className="tutorial-cell" scope="row">{feature}</th>
            <td className="tutorial-cell clue"><CellHeading>{heading.askedFor}</CellHeading>{' '}<span className="italic">{askedFor}</span></td>
            <td className="tutorial-cell muted-ink"><CellHeading>{heading.mouse}</CellHeading>{' '}{mouse}</td>
            <td className="tutorial-cell muted-ink"><CellHeading>{heading.keyboard}</CellHeading>{' '}{keyboard}</td>
          </tr>)}
      </tbody>
    </table>
  </>;
