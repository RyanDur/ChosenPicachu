import {waitFor, within} from '@testing-library/react';
import {maybe} from '@ryandur/sand';

type LineRole = 'paragraph' | 'status';

const readsAs = (words: string | RegExp) => ({textContent}: HTMLElement): boolean =>
  typeof words === 'string' ? textContent === words : words.test(maybe(textContent).orElse(''));

const all = (place: HTMLElement, role: LineRole, words: string | RegExp): HTMLElement[] =>
  within(place).queryAllByRole(role).filter(readsAs(words));

const ifAny = (place: HTMLElement, role: LineRole, words: string | RegExp): HTMLElement | null => {
  const [line, ...others] = all(place, role, words);
  if (others.length) throw new Error(`${others.length + 1} elements with the role ${role} read ${words}, not one`);
  return maybe(line).orNull();
};

const find = (place: HTMLElement, role: LineRole, words: string | RegExp): Promise<HTMLElement> => waitFor(() => {
  const line = ifAny(place, role, words);
  if (line) return line;
  throw new Error(`no element with the role ${role} reads ${words}`);
});

export const roleText = {find, ifAny};
