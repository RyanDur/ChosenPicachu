import {waitFor, within} from '@testing-library/react';
import {maybe} from '@ryandur/sand';

type LineRole = 'paragraph' | 'status';

const readsAs = (words: string | RegExp) => ({textContent}: HTMLElement): boolean =>
  typeof words === 'string' ? textContent === words : words.test(maybe(textContent).orElse(''));

const all = (place: HTMLElement, role: LineRole, words: string | RegExp, {hidden} = {hidden: false}): HTMLElement[] =>
  within(place).queryAllByRole(role, {hidden}).filter(readsAs(words));

const one = (described: string, search: () => readonly HTMLElement[]): Promise<HTMLElement> => waitFor(() => {
  const found = search();
  if (found.length === 1) return found[0];
  throw new Error(`${found.length} ${described}, not one`);
});

const find = (place: HTMLElement, role: LineRole, words: string | RegExp): Promise<HTMLElement> =>
  one(`elements with the role ${role} read ${words}`, () => all(place, role, words));

const allWithHidden = (place: HTMLElement, role: LineRole, words: string | RegExp): HTMLElement[] =>
  all(place, role, words, {hidden: true});

const ifAny = (place: HTMLElement, words: string | RegExp): HTMLElement | null =>
  maybe([...allWithHidden(place, 'paragraph', words), ...allWithHidden(place, 'status', words)][0]).orNull();

export const roleText = {one, find, ifAny};
