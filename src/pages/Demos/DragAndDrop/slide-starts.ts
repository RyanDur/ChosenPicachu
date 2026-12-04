import {Maybe, maybe, not, nothing, some} from '@ryandur/sand';

export type Places = Readonly<Record<string, number>>;

export type Slide = {readonly places: number; readonly again: boolean; readonly running: boolean};

export type SlideStarts = Readonly<Record<string, Slide>>;

const afterCrossing = (item: string, neighborComesFirst: boolean): Places =>
  ({[item]: neighborComesFirst ? -1 : 1});

const afterKeyboardStep = (order: readonly string[], walker: string, step: 1 | -1): Places => {
  const neighbor = order[order.indexOf(walker) + step];
  return {[walker]: -step, [neighbor]: step};
};

const afterSettle = (orderBefore: readonly string[], orderAfter: readonly string[]): Places =>
  Object.fromEntries(orderAfter
    .filter((item, at) => orderBefore.indexOf(item) !== at)
    .map(item => [item, orderBefore.indexOf(item) - orderAfter.indexOf(item)]));

const begun = (starts: SlideStarts, places: Places): SlideStarts => ({
  ...starts,
  ...Object.fromEntries(Object.entries(places).map(([item, from]) =>
    [item, {places: from, again: maybe(starts[item]).map(({again}) => not(again)).orElse(false), running: true}]))
});

const underway = (starts: SlideStarts, item: string): Maybe<Slide> =>
  maybe(starts[item]).mBind(slide => slide.running ? some(slide) : nothing());

const ended = (starts: SlideStarts, item: string): SlideStarts =>
  maybe(starts[item]).map(slide => ({...starts, [item]: {...slide, running: false}})).orElse(starts);

type SlideStartsModule = {
  underway: (starts: SlideStarts, item: string) => Maybe<Slide>;
  afterCrossing: (item: string, neighborComesFirst: boolean) => Places;
  afterKeyboardStep: (order: readonly string[], walker: string, step: 1 | -1) => Places;
  afterSettle: (orderBefore: readonly string[], orderAfter: readonly string[]) => Places;
  begun: (starts: SlideStarts, places: Places) => SlideStarts;
  ended: (starts: SlideStarts, item: string) => SlideStarts;
};

export const slideStarts: SlideStartsModule = {underway, afterCrossing, afterKeyboardStep, afterSettle, begun, ended};
