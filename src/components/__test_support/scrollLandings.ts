import {maybe, Maybe, some} from '@ryandur/sand';
import * as schema from 'schemawax';
import {onTestFinished, vi} from 'vitest';

export type Landing = {where: 'page' | 'elsewhere'; x: number; y: number};

const options = schema.object({required: {top: schema.number}, optional: {left: schema.number}});

const placeOf = ([first, second]: unknown[]): Maybe<[number, number]> =>
  typeof first === 'number' && typeof second === 'number'
    ? some<[number, number]>([first, second])
    : maybe(options.decode(first)).map(({left = 0, top}): [number, number] => [left, top]);

const landingPlace = (scrolled: unknown): Landing['where'] => scrolled === window ? 'page' : 'elsewhere';

const record = (): readonly Landing[] => {
  const landings: Landing[] = [];
  const noteLanding = function (this: unknown, ...args: unknown[]): void {
    placeOf(args).map(([x, y]) => landings.push({where: landingPlace(this), x, y}));
  };
  const page = vi.spyOn(window, 'scrollTo').mockImplementation(noteLanding);
  const scrollers = vi.spyOn(Element.prototype, 'scrollTo').mockImplementation(noteLanding);
  onTestFinished(() => {
    page.mockRestore();
    scrollers.mockRestore();
  });
  return landings;
};

export const scrollLandings = {
  record,
  atTheTop: (where: Landing['where']): Landing => ({where, x: 0, y: 0})
};
