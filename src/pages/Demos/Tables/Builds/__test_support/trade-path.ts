import {screen, within} from '@testing-library/react';

const found = (): Promise<HTMLElement> => screen.findByRole('list', {name: 'The path of a trade'});
const allSteps = async (): Promise<HTMLElement[]> => within(await found()).getAllByRole('listitem');
const nameOf = (step: HTMLElement): string => within(step).getByRole('strong').textContent ?? '';

const step = async (name: string): Promise<HTMLElement> => {
  const named = (await allSteps()).find(each => nameOf(each) === name);
  if (named) return named;
  throw new Error(`no step named ${name} on the path of a trade`);
};

export const tradePath = {
  found,
  allSteps,
  stepNames: async (): Promise<string[]> => (await allSteps()).map(nameOf),
  step
};
