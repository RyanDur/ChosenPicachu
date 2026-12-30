import {shownNumbers} from '../StillTable/vanilla/shownNumbers';
import {marketSnapshot} from '../StillTable/marketSnapshot';

const {initial, reduce} = shownNumbers.slice;

describe('the numbers the still frame shows', () => {
  test('stay on the set the reader chose when the market answers after it', () => {
    const chose = reduce(initial, shownNumbers.readerChose({numbers: 'set-1'}));

    const answered = reduce(chose, shownNumbers.marketAnswered({rows: marketSnapshot.waitingRows}));

    expect(shownNumbers.snapshotOf(answered)).toEqual(shownNumbers.snapshotOf(chose));
  });

  test('are no longer busy once the reader chooses a set, though the market is still quiet', () => {
    const chose = reduce(initial, shownNumbers.readerChose({numbers: 'set-1'}));

    expect(shownNumbers.snapshotOf(chose)).toMatchObject({busy: false});
  });
});
