import {screen, within} from '@testing-library/react';
import {is, maybe} from '@ryandur/sand';

const all = async (): Promise<HTMLElement[]> =>
  within(await screen.findByRole('list', {name: 'The two sides'})).getAllByRole('listitem');

const colorOf = (side: HTMLElement): string | undefined => side.textContent?.match(/White|Black/)?.[0];

const withoutItsClock = (side: HTMLElement): string => within(side).queryAllByRole('timer')
  .reduce((read, clock) => read.replace(maybe(clock.textContent).orElse(''), ''), maybe(side.textContent).orElse(''))
  .trim();

const inOrder = async (): Promise<(string | undefined)[]> => (await all()).map(colorOf);

const markedToMove = async (): Promise<(string | undefined)[]> =>
  (await all()).filter(side => is(within(side).queryAllByText('to move').length)).map(colorOf);

const read = async (): Promise<string[]> => (await all()).map(withoutItsClock);

export const chessSides = {inOrder, markedToMove, read};
