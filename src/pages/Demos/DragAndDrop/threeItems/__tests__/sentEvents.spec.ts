import {describe, expect, it} from 'vitest';
import {sentEvents} from '../sentEvents';

const anItemDraggedOntoB = sentEvents.ended(sentEvents.droppedOn(sentEvents.overOn(sentEvents.startedOn('A'), 'B'), 'B'));

describe('the events the browser sent', () => {
  it('a drag of the list’s own keeps adding to its record while it is under way', () => {
    const over = sentEvents.overOn(sentEvents.overOn(sentEvents.startedOn('A'), 'B'), 'B');

    expect(sentEvents.toldOf(over)).toBe('dragstart on A → dragover on B ×2');
  });

  it('a dragover after the list’s own drag ended starts a record of a drag from outside the list', () => {
    expect(sentEvents.toldOf(sentEvents.overOn(anItemDraggedOntoB, 'C'))).toBe('from outside the list: dragover on C ×1');
  });

  it('a dragover before any drag of the list’s own starts a record of a drag from outside the list', () => {
    expect(sentEvents.toldOf(sentEvents.overOn(sentEvents.none, 'C'))).toBe('from outside the list: dragover on C ×1');
  });

  it('a drag from outside the list keeps its drop in its own record', () => {
    const dropped = sentEvents.droppedOn(sentEvents.overOn(anItemDraggedOntoB, 'C'), 'C');

    expect(sentEvents.toldOf(dropped)).toBe('from outside the list: dragover on C ×1 → drop on C');
  });

  it('a dragover after a drag from outside the list dropped starts a record of its own', () => {
    const dropped = sentEvents.droppedOn(sentEvents.overOn(sentEvents.none, 'C'), 'C');

    expect(sentEvents.toldOf(sentEvents.overOn(dropped, 'A'))).toBe('from outside the list: dragover on A ×1');
  });

  it('a dragover after a drag from outside the list left starts a record of its own', () => {
    const leftTheList = sentEvents.leftTheList(sentEvents.overOn(sentEvents.overOn(sentEvents.none, 'C'), 'C'));

    expect(sentEvents.toldOf(sentEvents.overOn(leftTheList, 'C'))).toBe('from outside the list: dragover on C ×1');
  });

  it('a drag of the list’s own that leaves the list is still under way', () => {
    const leftTheList = sentEvents.leftTheList(sentEvents.overOn(sentEvents.startedOn('A'), 'B'));

    expect(sentEvents.toldOf(sentEvents.overOn(leftTheList, 'B'))).toBe('dragstart on A → dragover on B ×2');
  });
});
