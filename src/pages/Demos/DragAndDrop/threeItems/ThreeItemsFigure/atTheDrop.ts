import {Maybe, nothing, some} from '@ryandur/sand';
import {EventsSent, eventsSent} from '../eventsSent';
import {MovesBy, ThreeItemsBehavior, whatTheListDoes} from '../threeItemsBehavior';

export type AtTheDrop = {readonly readPayload: () => string; readonly sent: EventsSent};

const carriedBy: Record<MovesBy, (dropped: AtTheDrop) => Maybe<string>> = {
  nothing: () => nothing(),
  'the payload': ({readPayload}) => some(readPayload()),
  'the held item': ({sent}) => eventsSent.itemHeld(sent)
};

const carried = (behavior: ThreeItemsBehavior, dropped: AtTheDrop): Maybe<string> =>
  carriedBy[whatTheListDoes[behavior].movesBy](dropped);

export const atTheDrop = {carried};
