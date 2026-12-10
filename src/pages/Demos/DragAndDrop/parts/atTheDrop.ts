import {Maybe, nothing, some} from '@ryandur/sand';
import {EventsSent, eventsSent} from './events-sent';
import {MovesBy, ThreeItemsBehavior, whatTheListDoes} from './ThreeItemsBehavior';

export type AtTheDrop = {readonly payload: () => string; readonly sent: EventsSent};

const carriedBy: Record<MovesBy, (atTheDrop: AtTheDrop) => Maybe<string>> = {
  nothing: () => nothing(),
  'the payload': ({payload}) => some(payload()),
  'the held item': ({sent}) => eventsSent.itemHeld(sent)
};

export const carriedAtTheDrop = (behavior: ThreeItemsBehavior, atTheDrop: AtTheDrop): Maybe<string> =>
  carriedBy[whatTheListDoes[behavior].movesBy](atTheDrop);
