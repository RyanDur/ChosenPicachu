import {describe, expect, it} from 'vitest';
import {waitFor} from '@testing-library/react';
import {heldHandles} from '../__test_support';

const buysFirst = ['lookback', 'buys', 'trades'];
const lookbackPastTrades = ['trades', 'lookback', 'buys'];

describe('a resize handle held by a pointer', () => {
  it('lets go once a column move takes its pointer, so an arrow after it tells its resize', async () => {
    const {redrawn} = heldHandles.shown();
    await heldHandles.hold('trades');
    heldHandles.pointerLost('trades');

    redrawn(buysFirst);
    await heldHandles.widenByKey('trades');

    await waitFor(() => expect(heldHandles.told()).toHaveTextContent('trades'));
  });

  it('keeps a hold that still has its pointer when a column moves', async () => {
    const {redrawn} = heldHandles.shown();
    await heldHandles.hold('trades');

    redrawn(lookbackPastTrades);
    await heldHandles.widenByKey('trades');

    expect(heldHandles.told()).toBeEmptyDOMElement();
  });
});

describe('a header in a plain table, which sends no box', () => {
  it('is not lifted by a press, so an arrow key still moves its column', async () => {
    heldHandles.shown(['lookback', 'trades', 'buys', 'sells']);
    await heldHandles.holdHeader('trades');

    await heldHandles.moveByKey('trades');

    await waitFor(() => expect(heldHandles.moveTold()).toHaveTextContent('trades'));
  });
});
