import {Maybe, nothing, some} from '@ryandur/sand';
import {SentEvents, sentEvents} from '../sentEvents';
import {MoveSource, ThreeItemsBehavior, behaviorTraits} from '../threeItemsBehavior';

export type DropReading = {readonly readPayload: () => string; readonly sent: SentEvents};

const carriedBy: Record<MoveSource, (reading: DropReading) => Maybe<string>> = {
  nothing: () => nothing(),
  'the payload': ({readPayload}) => some(readPayload()),
  'the held item': ({sent}) => sentEvents.itemHeld(sent)
};

const carried = (behavior: ThreeItemsBehavior, reading: DropReading): Maybe<string> =>
  carriedBy[behaviorTraits[behavior].moveSource](reading);

export const dropReading = {carried};
