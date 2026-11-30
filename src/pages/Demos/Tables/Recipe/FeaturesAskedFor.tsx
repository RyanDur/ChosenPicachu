import {FC} from 'react';
import {tableParts} from '../part-pages';
import {tableTutorials} from '../tutorial-pages';
import {cellHeadingLook} from './cellHeadingLook';

const heading = {feature: 'the feature', askedFor: 'asked for by', mouse: 'by mouse', keyboard: 'by keyboard'};

type Feature = Record<keyof typeof heading, string>;

const features: Feature[] = [
  {feature: 'Move a column', askedFor: '“never next to each other”', mouse: 'drag the header', keyboard: 'nudge with arrows'},
  {feature: 'Move a row', askedFor: '“changes through the day”', mouse: 'drag the grip', keyboard: 'nudge with arrows'},
  {feature: 'Order the rows by a measure', askedFor: '“on top without hunting for it”', mouse: 'a menu on the header', keyboard: 'the same menu, focused'},
  {feature: 'Widen a column', askedFor: '“can’t read them to the cent”', mouse: 'drag the edge', keyboard: 'arrows on the handle'}
];

export const FeaturesAskedFor: FC = () =>
  <>
    <p className="paragraph pretty-wrapped">
      Parts {tableParts.told('the-need-and-its-clues').ordinal} to {tableParts.told('the-slices').ordinal} find what
      the trader asked for, and parts {tableParts.told('the-still-table').ordinal} to {tableTutorials.ordinalOf('resize')} build it, one slice to a part, each feature
      traceable to something the trader said. The machine has a mouse and a keyboard, so every arrangement a pointer
      can make, a key can make too.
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
            <td className="tutorial-cell clue"><span className={cellHeadingLook}>{heading.askedFor}</span>{' '}<span className="italic">{askedFor}</span></td>
            <td className="tutorial-cell muted-ink"><span className={cellHeadingLook}>{heading.mouse}</span>{' '}{mouse}</td>
            <td className="tutorial-cell muted-ink"><span className={cellHeadingLook}>{heading.keyboard}</span>{' '}{keyboard}</td>
          </tr>)}
      </tbody>
    </table>
  </>;
