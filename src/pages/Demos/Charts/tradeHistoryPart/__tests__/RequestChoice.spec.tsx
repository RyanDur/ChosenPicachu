import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {chartPageAt, demosPage} from '@pages/Demos/__test_support';
import {tradeHistoryPart} from '../__test_support/tradeHistoryPart';
import {listings} from '@pages/Demos/tutorial/__test_support';

const thePastPage = chartPageAt('join-the-past');
const writtenAlone = chartPageAt('join-the-past', '?demos-request=typescript-alone');

beforeEach(() => {
  vi.useFakeTimers({toFake: ['setInterval', 'clearInterval']});
});

afterEach(() => {
  vi.useRealTimers();
});

describe('the request, written', () => {
  test('starts written with AsyncResult', async () => {
    render(<TestApp at={thePastPage}/>);

    expect(await tradeHistoryPart.request('with AsyncResult')).toBeChecked();
  });

  test('written with TypeScript alone, choosing it is kept in the address', async () => {
    render(<TestApp at={thePastPage}/>);

    await tradeHistoryPart.chooseRequest('with TypeScript alone');

    expect(await appAddress.movedOnFrom(thePastPage)).toBe(writtenAlone);
  });

  test('written with TypeScript alone in the address, is shown chosen', async () => {
    render(<TestApp at={writtenAlone}/>);

    expect(await tradeHistoryPart.request('with TypeScript alone')).toBeChecked();
  });

  test('written with TypeScript alone, lists the two tracks and the switch between them before Ask', async () => {
    render(<TestApp at={writtenAlone}/>);
    await tradeHistoryPart.place();

    expect(listings.steps(listings.headed(demosPage.part('Join the past to the present'), 'Script · the steps, in order'))
      .map(([step]) => step)).toEqual([
      'The two tracks',
      'The switch between the tracks',
      'Ask',
      'The chain',
      'Check 1',
      'Check 2',
      'Check 3',
      'Check 4',
      'Name the numbers',
      'Use it, or fail',
      'Stop',
      'The cut',
      'The join'
    ]);
  });

  test('written with TypeScript alone, links its own working code', async () => {
    render(<TestApp at={writtenAlone}/>);

    expect(await tradeHistoryPart.workingCode()).toEqual([
      ['components/market/coinbaseHistory.ts',
        'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/coinbaseHistory.ts'],
      ['market/plainTypeScript/historyWithTypeScriptAlone.ts',
        'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/plainTypeScript/historyWithTypeScriptAlone.ts'],
      ['transport/refusals.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/transport/refusals.ts'],
      ['market/candles/periods.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/candles/periods.ts']
    ]);
  });

  test('written with AsyncResult, marks its own row in the table that compares the two ways', async () => {
    render(<TestApp at={thePastPage}/>);

    expect(await tradeHistoryPart.wayRow('With AsyncResult')).toHaveAttribute('aria-current', 'true');
    expect(await tradeHistoryPart.wayRow('With TypeScript alone')).not.toHaveAttribute('aria-current');
  });

  test('written with TypeScript alone, marks its own row in the table that compares the two ways', async () => {
    render(<TestApp at={writtenAlone}/>);

    expect(await tradeHistoryPart.wayRow('With TypeScript alone')).toHaveAttribute('aria-current', 'true');
    expect(await tradeHistoryPart.wayRow('With AsyncResult')).not.toHaveAttribute('aria-current');
  });
});
