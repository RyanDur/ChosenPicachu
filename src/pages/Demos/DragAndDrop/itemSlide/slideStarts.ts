import {Maybe, maybe, not, nothing, some} from '@ryandur/sand';

export type Places = Readonly<Record<string, number>>;

export type Slide = {readonly places: number; readonly again: boolean; readonly running: boolean};

export type SlideStarts = Readonly<Record<string, Slide>>;

const passedOnTheWay = (order: readonly string[], held: string, neighbor: string): readonly string[] => {
  const heldAt = order.indexOf(held);
  const neighborAt = order.indexOf(neighbor);
  return heldAt < neighborAt ? order.slice(heldAt + 1, neighborAt + 1) : order.slice(neighborAt, heldAt);
};

const afterCrossing = (order: readonly string[], held: string, neighbor: string): Places => {
  const startsFrom = order.indexOf(neighbor) < order.indexOf(held) ? -1 : 1;
  return Object.fromEntries(passedOnTheWay(order, held, neighbor).map(item => [item, startsFrom]));
};

const afterTheDrop = (before: readonly string[], after: readonly string[]): Places =>
  Object.fromEntries(after
    .map(item => [item, before.indexOf(item) - after.indexOf(item)] as const)
    .filter(([, from]) => from !== 0));

const afterKeyboardStep = (order: readonly string[], walker: string, step: 1 | -1): Places => {
  const neighbor = order[order.indexOf(walker) + step];
  return {[walker]: -step, [neighbor]: step};
};

const begun = (starts: SlideStarts, places: Places): SlideStarts => ({
  ...starts,
  ...Object.fromEntries(Object.entries(places).map(([item, from]) =>
    [item, {places: from, again: maybe(starts[item]).map(({again}) => not(again)).orElse(false), running: true}]))
});

const underway = (starts: SlideStarts, item: string): Maybe<Slide> =>
  maybe(starts[item]).mBind(slide => slide.running ? some(slide) : nothing());

const slidingInTheWay = (starts: SlideStarts, order: readonly string[], held: string, neighbor: string): boolean =>
  [held, ...passedOnTheWay(order, held, neighbor)].some(item => not(underway(starts, item).isNothing));

const ended = (starts: SlideStarts, item: string): SlideStarts =>
  maybe(starts[item]).map(slide => ({...starts, [item]: {...slide, running: false}})).orElse(starts);

const stopped = (starts: SlideStarts, items: readonly string[]): SlideStarts =>
  Object.fromEntries(Object.entries(starts).filter(([item]) => not(items.includes(item))));

type SlideStartsModule = {
  underway: (starts: SlideStarts, item: string) => Maybe<Slide>;
  slidingInTheWay: (starts: SlideStarts, order: readonly string[], held: string, neighbor: string) => boolean;
  afterCrossing: (order: readonly string[], held: string, neighbor: string) => Places;
  afterTheDrop: (before: readonly string[], after: readonly string[]) => Places;
  afterKeyboardStep: (order: readonly string[], walker: string, step: 1 | -1) => Places;
  begun: (starts: SlideStarts, places: Places) => SlideStarts;
  ended: (starts: SlideStarts, item: string) => SlideStarts;
  stopped: (starts: SlideStarts, items: readonly string[]) => SlideStarts;
};

export const slideStarts: SlideStartsModule =
  {underway, slidingInTheWay, afterCrossing, afterTheDrop, afterKeyboardStep, begun, ended, stopped};
