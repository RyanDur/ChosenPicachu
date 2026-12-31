import {carve, Line, lines} from '@components/samples';
import {Position} from '../../../readerSettings';
import {MeasureOrigin} from './secondPosition';
import sheet from './PositionExhibit.css?sample';

const pageMarkup = (position: Position, measuredFrom: MeasureOrigin): string[] => [
  '<p>the top of the page</p>',
  measuredFrom === 'parent' ? '<section class="parent positioned">' : '<section class="parent">',
  '  <p>First</p>',
  `  <p class="second ${position}">Second</p>`,
  '  <p>Third</p>',
  '  <p>more inside the parent</p>',
  '</section>'
];

const transformedViewMarkup = (pageLines: string[]): string[] =>
  ['<section class="little-view transformed">', ...pageLines.map(line => `  ${line}`), '</section>'];

const markup = (position: Position, measuredFrom: MeasureOrigin): Line[] => {
  const pageLines = pageMarkup(position, measuredFrom);
  return lines.markedAt((measuredFrom === 'view' ? transformedViewMarkup(pageLines) : pageLines).map(lines.plain),
    'class="second');
};

const rules = (position: Position, measuredFrom: MeasureOrigin): Line[] => lines.fromExhibit([
  ...lines.markedAt(carve.unit(sheet, `.second.${position} {`), `position: ${position};`),
  ...measuredFrom === 'parent'
    ? [lines.blank, ...lines.markedAt(carve.unit(sheet, '.parent.positioned {'), 'position: relative;')]
    : [],
  ...measuredFrom === 'view' ? [lines.blank, ...carve.unit(sheet, '.little-view.transformed {')] : []
]);

export const positionSamples = {markup, rules};
