import {waitFor, within} from '@testing-library/react';
import {maybe} from '@ryandur/sand';

type LineRole = 'paragraph' | 'status';

const readsAs = (words: string | RegExp) => ({textContent}: HTMLElement): boolean =>
  typeof words === 'string' ? textContent === words : words.test(maybe(textContent).orElse(''));

const all = (place: HTMLElement, role: LineRole, words: string | RegExp, {hidden} = {hidden: false}): HTMLElement[] =>
  within(place).queryAllByRole(role, {hidden}).filter(readsAs(words));

const find = (place: HTMLElement, role: LineRole, words: string | RegExp): Promise<HTMLElement> => waitFor(() => {
  const lines = all(place, role, words);
  if (lines.length === 1) return lines[0];
  throw new Error(`${lines.length} elements with the role ${role} read ${words}, not one`);
});

const allWithHidden = (place: HTMLElement, role: LineRole, words: string | RegExp): HTMLElement[] =>
  all(place, role, words, {hidden: true});

const ifAny = (place: HTMLElement, words: string | RegExp): HTMLElement | null =>
  maybe([...allWithHidden(place, 'paragraph', words), ...allWithHidden(place, 'status', words)][0]).orNull();

export const roleText = {find, ifAny};
