import {eventsSent} from '../../events-sent';
import {orderAfterDrop} from '../order-after-drop';

describe('the order after a drop', () => {
  it('moves an item lifted from the list to where it lands', () => {
    const sent = eventsSent.overOn(eventsSent.startedOn('A'), 'C');

    expect(orderAfterDrop({order: ['A', 'B', 'C'], sent, lifted: 'A', onto: 'C'})).toEqual(['B', 'C', 'A']);
  });

  it('moves nothing for text that names an item but was dragged from outside the list', () => {
    const sent = eventsSent.overOn(eventsSent.none, 'A');

    expect(orderAfterDrop({order: ['A', 'B', 'C'], sent, lifted: 'B', onto: 'A'})).toEqual(['A', 'B', 'C']);
  });
});
