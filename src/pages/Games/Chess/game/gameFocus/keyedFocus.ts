import {maybe, not} from '@ryandur/sand';

type SentFocus<Item extends PropertyKey> = {readonly to: Item; readonly arrived: boolean};

export type KeyedFocus<Item extends PropertyKey> = {
  readonly sentTo?: SentFocus<Item>;
  readonly timesTo: Readonly<Partial<Record<Item, number>>>;
};

export type ItemFocus = {readonly focusKey: () => string; readonly takesTheFocus: () => boolean};

const timesSentTo = <Item extends PropertyKey>({timesTo}: KeyedFocus<Item>, item: Item) => maybe<number>(timesTo[item]);

const sentTo = <Item extends PropertyKey>(focus: KeyedFocus<Item>, item: Item): KeyedFocus<Item> => ({
  sentTo: {to: item, arrived: false},
  timesTo: {...focus.timesTo, [item]: timesSentTo(focus, item).orElse(0) + 1}
});

const cameIn = <Item extends PropertyKey>(focus: KeyedFocus<Item>): KeyedFocus<Item> => maybe(focus.sentTo)
  .mBind(sent => maybe(sent.arrived ? undefined : sent))
  .map((sent): KeyedFocus<Item> => ({...focus, sentTo: {...sent, arrived: true}}))
  .orElse(focus);

const on = <Item extends PropertyKey>(focus: KeyedFocus<Item>, item: Item, named: string): ItemFocus => ({
  focusKey: () => timesSentTo(focus, item).map(times => `${named} sent ${times}`).orElse(named),
  takesTheFocus: () => maybe(focus.sentTo)
    .mBind(sent => maybe(sent.to === item ? sent : undefined))
    .map(({arrived}) => not(arrived))
    .orElse(false)
});

export const keyedFocus = {sentTo, cameIn, on};
