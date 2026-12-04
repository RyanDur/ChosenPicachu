import {not} from '@ryandur/sand';

export const inDocumentOrder = (one: Element, other: Element): number =>
  one.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;

export const outOfReadingOrder = (elements: readonly Element[]): Element[] =>
  elements.slice(1).filter((next, at) =>
    not(elements[at].compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING));
