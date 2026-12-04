import {EventsSent, eventsSent} from '../events-sent';

type Drop = {
  readonly order: readonly string[];
  readonly sent: EventsSent;
  readonly lifted: string;
  readonly onto: string;
};

const moved = (order: readonly string[], lifted: string, onto: string): readonly string[] => {
  const without = order.filter(letter => letter !== lifted);
  return [...without.slice(0, order.indexOf(onto)), lifted, ...without.slice(order.indexOf(onto))];
};

export const orderAfterDrop = ({order, sent, lifted, onto}: Drop): readonly string[] =>
  eventsSent.startedOnAnItem(sent) ? moved(order, lifted, onto) : order;
