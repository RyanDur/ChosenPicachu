import {describe, expect, it} from 'vitest';
import {waitFor} from '@testing-library/react';
import {heldHandles} from '../__test_support';

const buysFirst = ['lookback', 'buys', 'trades'];
const lookbackPastTrades = ['trades', 'lookback', 'buys'];
const everyHeader = heldHandles.arrived;

describe('a resize handle held by a pointer', () => {
  it('lets go once a column move takes its pointer, so an arrow after it tells its resize', async () => {
    const {redrawn} = heldHandles.shown();
    redrawn(heldHandles.arrived, everyHeader);
    await heldHandles.hold('trades');
    heldHandles.pointerLost('trades');

    redrawn(buysFirst, everyHeader);
    await heldHandles.widenByKey('trades');

    await waitFor(() => expect(heldHandles.told()).toHaveTextContent('trades'));
  });

  it('keeps its hold when a column move leaves its header in place', async () => {
    const {redrawn} = heldHandles.shown();
    redrawn(heldHandles.arrived, everyHeader);
    await heldHandles.hold('trades');

    redrawn(lookbackPastTrades, everyHeader);
    await heldHandles.widenByKey('trades');

    expect(heldHandles.told()).toBeEmptyDOMElement();
  });
});

describe('the floors the headers report', () => {
  it('raise a link’s shares once every header has reported', async () => {
    const {redrawn} = heldHandles.shown();
    await waitFor(() => expect(heldHandles.resizeButton('trades')).toHaveAccessibleName('resize trades, 10%'));

    redrawn(heldHandles.arrived, everyHeader);

    await waitFor(() => expect(heldHandles.resizeButton('trades')).toHaveAccessibleName('resize trades, 34%'));
  });

  it('leave a link’s shares as they are while a header has not reported', async () => {
    const {redrawn} = heldHandles.shown();
    await waitFor(() => expect(heldHandles.resizeButton('trades')).toHaveAccessibleName('resize trades, 10%'));

    redrawn(heldHandles.arrived, ['trades']);

    expect(heldHandles.resizeButton('trades')).toHaveAccessibleName('resize trades, 10%');
  });
});

describe('a handle reached before every header has reported its size', () => {
  it('gives its share once the last size arrives', async () => {
    const {redrawn} = heldHandles.shownWithoutALink();
    await heldHandles.reach('trades');

    redrawn(heldHandles.arrived, everyHeader);

    await waitFor(() => expect(heldHandles.resizeButton('trades')).toHaveAccessibleName('resize trades, 33%'));
  });

  it('raises a link that came while it asked to the floors the last size brings', async () => {
    const {redrawn} = heldHandles.shownWithoutALink();
    await heldHandles.reach('trades');
    redrawn(heldHandles.arrived, [], heldHandles.aLink);
    await waitFor(() => expect(heldHandles.resizeButton('trades')).toHaveAccessibleName('resize trades, 10%'));

    redrawn(heldHandles.arrived, everyHeader, heldHandles.aLink);

    await waitFor(() => expect(heldHandles.resizeButton('trades')).toHaveAccessibleName('resize trades, 34%'));
  });
});
