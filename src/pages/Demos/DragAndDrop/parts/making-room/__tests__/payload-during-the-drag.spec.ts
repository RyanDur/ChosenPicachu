import {Happened, threeItems} from '../../three-items';
import {payloadDuringTheDrag} from '../payload-during-the-drag';

const toldAfter = (...happenings: Happened[]) =>
  payloadDuringTheDrag.told(happenings.reduce(threeItems.next, threeItems.untouched({slidesTheMoved: false})));

describe('the payload during the drag', () => {
  it('invites a drag before one has happened', () => {
    expect(toldAfter()).toBe('drag an item, and this line says what dragover could read.');
  });

  it('says dragover got nothing back, and names the item our script kept', () => {
    expect(toldAfter(threeItems.started({on: 'A'}), threeItems.draggedOver('B', {readDuringTheDrag: ''}), threeItems.ended))
      .toBe('dragover read it and got nothing back. The lifted item, A, came from our own script.');
  });

  it('says dragover got nothing back, and names no item, for a drag from outside the list', () => {
    expect(toldAfter(threeItems.draggedOver('B', {readDuringTheDrag: ''}))).toBe('dragover read it and got nothing back.');
  });

  it('quotes what dragover read when the browser let it read', () => {
    expect(toldAfter(threeItems.started({on: 'A'}), threeItems.draggedOver('B', {readDuringTheDrag: 'A'}))).toBe('dragover read “A” from it.');
  });
});
