import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {stoppedTime} from '@page/pageTime/stoppedTime';
import {appAddress} from '@__test_support/appAddress';
import {chartPageAt, demosPage} from '@pages/Demos/__test_support';
import {listings} from '@pages/Demos/tutorial/__test_support';
import {tradeSocketPart} from '../__test_support/tradeSocketPart';

const socketPage = chartPageAt('open-a-socket');
const writtenAlone = chartPageAt('open-a-socket', '?demos-checks=typescript-alone');

describe('the three checks, written with TypeScript alone', () => {
  test('choosing them is kept in the address', async () => {
    render(<TestApp at={socketPage} time={stoppedTime}/>);

    await tradeSocketPart.chooseChecks('with TypeScript alone');

    expect(appAddress.shown()).toBe(writtenAlone);
  });

  test('chosen in the address, are shown chosen', async () => {
    render(<TestApp at={writtenAlone} time={stoppedTime}/>);

    expect(await tradeSocketPart.checks('with TypeScript alone')).toBeChecked();
  });

  test('list a message wrong on purpose as dropped, with the check it failed', async () => {
    render(<TestApp at={writtenAlone} time={stoppedTime}/>);

    await tradeSocketPart.bringNextMessage();

    expect(await tradeSocketPart.dropped()).toEqual([expect.stringMatching(/dropped: it is not JSON$/)]);
  });

  test('count what was kept and what was dropped', async () => {
    render(<TestApp at={writtenAlone} time={stoppedTime}/>);

    await tradeSocketPart.bringNextMessage(2);

    expect(await tradeSocketPart.result()).toHaveTextContent(/^6 messages so far: 5 kept as trades, 1 dropped\.$/);
  });

  test('trace a good message through every check', async () => {
    render(<TestApp at={writtenAlone} time={stoppedTime}/>);

    expect(await tradeSocketPart.trace()).toHaveTextContent(
      /^the newest message: parsed as JSON → has a match’s fields → its numbers are real → a trade$/);
  });

  test('trace a message that is not a match to the check it failed', async () => {
    render(<TestApp at={writtenAlone} time={stoppedTime}/>);

    await tradeSocketPart.bringNextMessage(6);

    expect(await tradeSocketPart.trace()).toHaveTextContent(/^the newest message: parsed as JSON → is not a match → nothing$/);
  });

  test('list their own script, the two tracks and the switch between them before Open', async () => {
    render(<TestApp at={writtenAlone} time={stoppedTime}/>);
    await tradeSocketPart.place();

    expect(listings.steps(listings.headed(demosPage.part('Open a socket'), 'Script · the steps, in order'))
      .map(([step]) => step)).toEqual([
      'The two tracks',
      'The switch between the tracks',
      'Open',
      'Subscribe',
      'Receive',
      'Check 1',
      'Check 2',
      'Check 3',
      'Fail',
      'Stop'
    ]);
  });

  test('name their own working code', async () => {
    render(<TestApp at={writtenAlone} time={stoppedTime}/>);

    expect(await tradeSocketPart.workingCode()).toEqual([
      ['components/market/coinbase.ts',
        'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/coinbase.ts'],
      ['market/plainTypeScript/plainCoinbase.ts',
        'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/plainTypeScript/plainCoinbase.ts'],
      ['components/market/exchange.ts',
        'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/exchange.ts'],
      ['components/market/frameBatch.ts',
        'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/frameBatch.ts'],
      ['components/market/liveTrades.ts',
        'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/liveTrades.ts'],
      ['components/market/marketSlice.ts',
        'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/marketSlice.ts'],
      ['market/plainTypeScript/tracks.ts',
        'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/plainTypeScript/tracks.ts']
    ]);
  });

  test('mark their own row in the table that compares the two ways', async () => {
    render(<TestApp at={writtenAlone} time={stoppedTime}/>);

    expect(await tradeSocketPart.wayRow('With TypeScript alone')).toHaveAttribute('aria-current', 'true');
    expect(await tradeSocketPart.wayRow('With Maybe')).not.toHaveAttribute('aria-current');
  });
});
