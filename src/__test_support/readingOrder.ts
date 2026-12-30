import {not} from '@ryandur/sand';

const compare = (one: Element, other: Element): number =>
  one.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;

const breaks = (elements: readonly Element[]): Element[] =>
  elements.slice(1).filter((next, at) =>
    not(elements[at].compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING));

export const readingOrder = {compare, breaks};
