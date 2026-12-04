import {describe, expect, it} from 'vitest';
import {eventsSent} from '../events-sent';

const anItemDraggedOntoB = eventsSent.ended(eventsSent.droppedOn(eventsSent.overOn(eventsSent.startedOn('A'), 'B'), 'B'));

describe('the events the browser sent', () => {
  it('a drag of the list’s own keeps adding to its record while it is under way', () => {
    const over = eventsSent.overOn(eventsSent.overOn(eventsSent.startedOn('A'), 'B'), 'B');

    expect(eventsSent.toldOf(over)).toBe('dragstart on A → dragover on B ×2');
  });

  it('a dragover after the list’s own drag ended starts a record of a drag from outside the list', () => {
    expect(eventsSent.toldOf(eventsSent.overOn(anItemDraggedOntoB, 'C'))).toBe('from outside the list: dragover on C ×1');
  });

  it('a dragover before any drag of the list’s own starts a record of a drag from outside the list', () => {
    expect(eventsSent.toldOf(eventsSent.overOn(eventsSent.none, 'C'))).toBe('from outside the list: dragover on C ×1');
  });

  it('a drag from outside the list keeps its drop in its own record', () => {
    const dropped = eventsSent.droppedOn(eventsSent.overOn(anItemDraggedOntoB, 'C'), 'C');

    expect(eventsSent.toldOf(dropped)).toBe('from outside the list: dragover on C ×1 → drop on C');
  });

  it('a dragover after a drag from outside the list dropped starts a record of its own', () => {
    const dropped = eventsSent.droppedOn(eventsSent.overOn(eventsSent.none, 'C'), 'C');

    expect(eventsSent.toldOf(eventsSent.overOn(dropped, 'A'))).toBe('from outside the list: dragover on A ×1');
  });

  it('a dragover after a drag from outside the list left starts a record of its own', () => {
    const leftTheList = eventsSent.leftTheList(eventsSent.overOn(eventsSent.overOn(eventsSent.none, 'C'), 'C'));

    expect(eventsSent.toldOf(eventsSent.overOn(leftTheList, 'C'))).toBe('from outside the list: dragover on C ×1');
  });

  it('a drag of the list’s own that leaves the list is still under way', () => {
    const leftTheList = eventsSent.leftTheList(eventsSent.overOn(eventsSent.startedOn('A'), 'B'));

    expect(eventsSent.toldOf(eventsSent.overOn(leftTheList, 'B'))).toBe('dragstart on A → dragover on B ×2');
  });
});
