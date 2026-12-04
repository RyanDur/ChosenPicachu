import {screen} from '@testing-library/react';

export const titleAbove = (element: Element): string | undefined =>
  screen.getAllByRole('heading')
    .filter(heading => heading.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING)
    .map(heading => heading.textContent)
    .pop();

const levelOf = (heading: Element): number => Number(heading.tagName.slice(1));

export const titleOver = (heading: Element): string | undefined =>
  screen.getAllByRole('heading')
    .filter(above => above.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING)
    .filter(above => levelOf(above) < levelOf(heading))
    .map(above => above.textContent)
    .pop();
