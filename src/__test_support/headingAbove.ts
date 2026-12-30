import {screen} from '@testing-library/react';
import {maybe} from '@ryandur/sand';

const nearest = (element: Element): string | undefined =>
  screen.getAllByRole('heading')
    .filter(heading => heading.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING)
    .map(heading => heading.textContent)
    .pop();

const levelOf = (heading: Element): number => maybe(/^H([1-6])$/.exec(heading.tagName)?.[1]).either(
  level => Number(level),
  () => {
    throw new Error(`${heading.tagName.toLowerCase()} "${heading.textContent}" has no heading level`);
  });

const outranking = (heading: Element): string | undefined =>
  screen.getAllByRole('heading')
    .filter(above => above.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING)
    .filter(above => levelOf(above) < levelOf(heading))
    .map(above => above.textContent)
    .pop();

export const headingAbove = {nearest, outranking};
