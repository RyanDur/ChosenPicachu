import {tableFrameState} from '../tableFrameState';
import {tableFrameChange} from '../table-frame-change';

const frame = document.createElement('iframe');
const firstBody = document.createElement('body');
const nextBody = document.createElement('body');

describe('the wait for a frame to apply the reader’s choices', () => {
  test('ends when the page gives up on the body it waited for', () => {
    const {waitingForTheFrame} = [
      tableFrameChange.loaded({frame, body: firstBody}), tableFrameChange.gaveUpWaiting({body: firstBody})
    ].reduce(tableFrameState.reduce, tableFrameState.initial);

    expect(waitingForTheFrame).toBe(false);
  });

  test('goes on for a frame that loaded again, when the page gives up on the body before', () => {
    const {waitingForTheFrame} = [
      tableFrameChange.loaded({frame, body: firstBody}),
      tableFrameChange.loaded({frame, body: nextBody}),
      tableFrameChange.gaveUpWaiting({body: firstBody})
    ].reduce(tableFrameState.reduce, tableFrameState.initial);

    expect(waitingForTheFrame).toBe(true);
  });
});
