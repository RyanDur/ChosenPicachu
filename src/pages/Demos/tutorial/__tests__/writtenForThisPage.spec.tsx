import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demosAt} from '@pages/Demos/__test_support';
import {listings} from '@pages/Demos/tutorial/__test_support';

const exhibitsBreakingTheRuleOn = async (page: string): Promise<string[][]> => {
  render(<TestApp at={demosAt(page)}/>);
  return listings.exhibitsBreakingTheWrittenRule();
};

describe('an exhibit says once, after its last listing written for the page, that it was written for the page', () => {
  test('on a box remembers the fold', async () => expect(await exhibitsBreakingTheRuleOn('accordions/a-box-remembers-the-fold')).toEqual([]));

  test('on the max-height guess', async () => expect(await exhibitsBreakingTheRuleOn('accordions/the-max-height-guess')).toEqual([]));

  test('on the z-index tab', async () => expect(await exhibitsBreakingTheRuleOn('z-index')).toEqual([]));

  test('on how position places a box', async () => expect(await exhibitsBreakingTheRuleOn('z-index/how-position-places-a-box')).toEqual([]));

  test('on why 9999 still loses', async () => expect(await exhibitsBreakingTheRuleOn('z-index/why-9999-still-loses')).toEqual([]));

  test('on what else forms a stacking context', async () => expect(await exhibitsBreakingTheRuleOn('z-index/what-else-forms-a-stacking-context')).toEqual([]));

  test('on why the popover wins', async () => expect(await exhibitsBreakingTheRuleOn('z-index/why-the-popover-wins')).toEqual([]));

  test('on a modal with the dialog element', async () => expect(await exhibitsBreakingTheRuleOn('z-index/a-modal-with-the-dialog-element')).toEqual([]));

  test('on why a fixed banner still loses', async () => expect(await exhibitsBreakingTheRuleOn('z-index/why-a-fixed-banner-still-loses')).toEqual([]));

  test('on let’s build this feature', async () => expect(await exhibitsBreakingTheRuleOn('z-index/lets-build-this-feature')).toEqual([]));

  test('on the drag sort tab', async () => expect(await exhibitsBreakingTheRuleOn('drag-and-drop')).toEqual([]));

  test('on where it may land', async () => expect(await exhibitsBreakingTheRuleOn('drag-and-drop/where-it-may-land')).toEqual([]));

  test('on the order changes', async () => expect(await exhibitsBreakingTheRuleOn('drag-and-drop/the-order-changes')).toEqual([]));

  test('on making room', async () => expect(await exhibitsBreakingTheRuleOn('drag-and-drop/making-room')).toEqual([]));

  test('on the item left behind', async () => expect(await exhibitsBreakingTheRuleOn('drag-and-drop/the-item-left-behind')).toEqual([]));

  test('on sliding the neighbors', async () => expect(await exhibitsBreakingTheRuleOn('drag-and-drop/sliding-the-neighbors')).toEqual([]));

  test('on the same moves from the keyboard', async () => expect(await exhibitsBreakingTheRuleOn('drag-and-drop/the-same-moves-from-the-keyboard')).toEqual([]));
});
