import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {computeAccessibleName} from 'dom-accessibility-api';

const card = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Chat'});

const cardIfAny = (): HTMLElement | null => screen.queryByRole('region', {name: 'Chat'});

const log = async (): Promise<HTMLElement> => within(await card()).findByRole('log');

const linesSaid = async (): Promise<string[][]> => within(await log()).queryAllByRole('listitem')
  .map(line => within(line).getAllByRole('paragraph').map(part => String(part.textContent)));

const notices = async (): Promise<HTMLElement[]> => within(await card()).getAllByRole('status');

const says = async (words: string): Promise<HTMLElement> => within(await card()).findByText(words);

const saysIfAny = async (words: string): Promise<HTMLElement | null> => within(await card()).queryByText(words);

const field = async (): Promise<HTMLElement> => within(await card()).findByRole('textbox', {name: 'Your message'});

const fieldIfAny = async (): Promise<HTMLElement | null> =>
  within(await card()).queryByRole('textbox', {name: 'Your message'});

const types = async (words: string): Promise<void> => userEvent.type(await field(), words);

const typesInstead = async (words: string): Promise<void> => {
  await userEvent.clear(await field());
  await types(words);
};

const send = async (): Promise<HTMLElement> => within(await card()).findByRole('button', {name: 'Send'});

export const gameChat = {
  field,
  fieldIfAny,
  log,
  goesToTheLog: async (): Promise<void> => userEvent.click(await log()),
  heading: async (): Promise<HTMLElement> => within(await card()).findByRole('heading', {name: 'Chat'}),
  send,
  types,
  typesInstead,
  pressesEnter: (): Promise<void> => types('{Enter}'),
  pressesSend: async (): Promise<void> => userEvent.click(await send()),
  card, cardIfAny, linesSaid, notices, says, saysIfAny,
  named: async (): Promise<string> => computeAccessibleName(await log())
};
