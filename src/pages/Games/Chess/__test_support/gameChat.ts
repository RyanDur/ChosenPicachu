import {screen, within} from '@testing-library/react';
import {computeAccessibleName} from 'dom-accessibility-api';

const card = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Chat'});

const cardIfAny = (): HTMLElement | null => screen.queryByRole('region', {name: 'Chat'});

const log = async (): Promise<HTMLElement> => within(await card()).findByRole('log');

const linesSaid = async (): Promise<string[][]> => within(await log()).queryAllByRole('listitem')
  .map(line => within(line).getAllByRole('paragraph').map(part => String(part.textContent)));

const notices = async (): Promise<HTMLElement[]> => within(await card()).getAllByRole('status');

const says = async (words: string): Promise<HTMLElement> => within(await card()).findByText(words);

const saysIfAny = async (words: string): Promise<HTMLElement | null> => within(await card()).queryByText(words);

export const gameChat = {
  card, cardIfAny, linesSaid, notices, says, saysIfAny,
  named: async (): Promise<string> => computeAccessibleName(await log())
};
